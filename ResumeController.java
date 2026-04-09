package AI_Driven.Resume.Analyzer;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.concurrent.ConcurrentHashMap;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

@RestController
@RequestMapping("/api/v1/resume")
@CrossOrigin(origins = "http://localhost:3000")
public class ResumeController {

    private final ResumeAnalyzerService  analyzerService;
    private final ProfileService         profileService;
    private final JobSearchService       jobSearchService;
    private final JobMatchingService     jobMatchingService;
    private final CareerPortalService    careerPortalService;

    private final Map<String, UserProfile> profileStore = new ConcurrentHashMap<>();
    private static final String DEFAULT_SESSION = "default";

    public ResumeController(ResumeAnalyzerService analyzerService,
                            ProfileService profileService,
                            JobSearchService jobSearchService,
                            JobMatchingService jobMatchingService,
                            CareerPortalService careerPortalService) {
        this.analyzerService     = analyzerService;
        this.profileService      = profileService;
        this.jobSearchService    = jobSearchService;
        this.jobMatchingService  = jobMatchingService;
        this.careerPortalService = careerPortalService;
    }

    /** STEP 1: Upload resume → build profile */
    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(@RequestBody Map<String, String> body) {
        String resumeText = body.get("resumeText");
        if (resumeText == null || resumeText.isBlank())
            return ResponseEntity.badRequest().body("resumeText is required");
        UserProfile profile = profileService.buildProfile(resumeText);
        profileStore.put(DEFAULT_SESSION, profile);
        return ResponseEntity.ok(profile);
    }

    /** STEP 2: Auto search LinkedIn + Adzuna aggregator */
    @PostMapping("/search")
    public ResponseEntity<?> searchJobs(@RequestBody Map<String, String> body) {
        UserProfile profile = profileStore.get(DEFAULT_SESSION);
        if (profile == null)
            return ResponseEntity.badRequest().body("Please upload your resume first");

        String platform = body.getOrDefault("platform", "both");
        List<JobMatch> rawJobs = jobSearchService.searchJobs(profile, platform);

        if (rawJobs == null || rawJobs.isEmpty())
            rawJobs = buildFallbackJobs(profile);

        // Fetch full JD for jobs that only have a snippet
        rawJobs.forEach(job -> {
            boolean noDesc = job.getJobDescription() == null || job.getJobDescription().isBlank();
            boolean hasUrl = job.getApplyUrl() != null && !job.getApplyUrl().isBlank();
            if (noDesc && hasUrl) {
                String desc = jobSearchService.fetchJobDescription(job.getApplyUrl());
                if (desc != null && !desc.isBlank()) job.setJobDescription(desc);
            }
        });

        List<JobMatch> ranked = jobMatchingService.scoreAndRankJobs(rawJobs, profile);
        return ResponseEntity.ok(ranked);
    }

    /** NEW: Scan 20 company career portals directly */
    @PostMapping("/career-portals")
    public ResponseEntity<?> searchCareerPortals() {
        UserProfile profile = profileStore.get(DEFAULT_SESSION);
        if (profile == null)
            return ResponseEntity.badRequest().body("Please upload your resume first");

        List<JobMatch> raw    = careerPortalService.searchCareerPortals(profile);
        List<JobMatch> ranked = jobMatchingService.scoreAndRankJobs(raw, profile);
        return ResponseEntity.ok(ranked);
    }

    /** Generate cover letter */
    @PostMapping("/cover-letter")
    public ResponseEntity<?> generateCoverLetter(@RequestBody JobMatch job) {
        UserProfile profile = profileStore.get(DEFAULT_SESSION);
        if (profile == null)
            return ResponseEntity.badRequest().body("Please upload your resume first");
        String cl = jobMatchingService.generateCoverLetter(job, profile);
        return ResponseEntity.ok(Map.of("coverLetter", cl));
    }

    /** Get stored profile */
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        UserProfile p = profileStore.get(DEFAULT_SESSION);
        return p == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(p);
    }

    /** Analyze resume vs manually pasted JD */
    @PostMapping("/analyze")
    public ResponseEntity<String> analyze(@RequestBody AnalysisRequest request) {
        return ResponseEntity.ok(analyzerService.analyzeResume(
            request.getResumeText(), request.getJobDescription()));
    }

    // ── Fallback cards when live scraping returns nothing ─────────────────
    private List<JobMatch> buildFallbackJobs(UserProfile profile) {
        String role         = profile.getTargetRoles() != null && !profile.getTargetRoles().isEmpty()
                            ? profile.getTargetRoles().get(0) : "Full Stack Developer";
        String encodedRole  = URLEncoder.encode(role, StandardCharsets.UTF_8);
        String level        = profile.getExperienceLevel();
        List<String> skills = profile.getSkills() != null ? profile.getSkills() : List.of();

        int seeded = Math.min((int) Math.ceil(skills.size() * 0.6), skills.size());
        String seededDesc = seeded > 0
            ? "Required skills: " + String.join(", ", skills.subList(0, seeded))
            : "Full Stack Developer role";

        String expNaukri = "junior".equalsIgnoreCase(level) ? "?experience=1-3" :
                           "mid".equalsIgnoreCase(level)    ? "?experience=3-6" : "";
        String expIndeed = "junior".equalsIgnoreCase(level) ? "&explvl=entry_level" :
                           "mid".equalsIgnoreCase(level)    ? "&explvl=mid_level" : "";
        String roleSlug  = role.toLowerCase().replaceAll("[^a-z0-9 ]","").trim().replace(" ","-");

        List<JobMatch> jobs = new ArrayList<>();
        Instant now = Instant.now();
        int idx = 0;

        List<String> cities = List.of("Bengaluru","Hyderabad","Chennai","Pune","Delhi");
        for (String city : cities) {
            String slug = city.toLowerCase();
            jobs.add(mkCard("naukri",   role, "Naukri Jobs",   city,
                "https://www.naukri.com/" + roleSlug + "-jobs-in-" + slug + expNaukri,
                seededDesc, now, idx++));
            jobs.add(mkCard("indeed",   role, "Indeed Jobs",   city,
                "https://in.indeed.com/jobs?q=" + encodedRole + "&l=" + URLEncoder.encode(city+",India",StandardCharsets.UTF_8) + expIndeed + "&sort=date",
                seededDesc, now, idx++));
            jobs.add(mkCard("linkedin", role, "LinkedIn Jobs", city,
                "https://www.linkedin.com/jobs/search/?keywords=" + encodedRole + "&location=" + URLEncoder.encode(city+",India",StandardCharsets.UTF_8) + "&f_E=2",
                seededDesc, now, idx++));
        }
        return jobs;
    }

    private JobMatch mkCard(String src, String title, String company, String loc,
                            String url, String desc, Instant base, int idx) {
        JobMatch j = new JobMatch();
        j.setSource(src); j.setTitle(title); j.setCompany(company);
        j.setLocation(loc); j.setApplyUrl(url); j.setJobDescription(desc);
        j.setSalaryRange("Not disclosed");
        j.setPostedDate(base.minusSeconds((long) idx * 3600).toString());
        return j;
    }
}