package AI_Driven.Resume.Analyzer;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Scrapes job openings directly from company career portals.
 * These jobs are often NOT posted on LinkedIn/Naukri/Indeed.
 *
 * Approach:
 * - Each company has a public /jobs or /careers page
 * - We fetch it and look for job listing links and titles
 * - No login required for any of these pages
 */
@Service
public class CareerPortalService {

    private static final String USER_AGENT =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
        "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
    private static final int TIMEOUT_MS = 12_000;

    /**
     * Ordered map of company name → their public jobs search URL with role keyword.
     * These are direct search pages — no login needed.
     */
    private List<Map.Entry<String, String>> buildPortalList(String role, String encodedRole) {
        List<Map.Entry<String, String>> portals = new ArrayList<>();

        // ── Indian Product Companies ────────────────────────────────────
        portals.add(Map.entry("Flipkart",   "https://www.flipkartcareers.com/#!/joblist"));
        portals.add(Map.entry("Swiggy",     "https://careers.swiggy.com/#careers"));
        portals.add(Map.entry("Razorpay",   "https://razorpay.com/jobs/"));
        portals.add(Map.entry("PhonePe",    "https://careers.phonepe.com/"));
        portals.add(Map.entry("Freshworks", "https://careers.freshworks.com/jobs?keywords=" + encodedRole));
        portals.add(Map.entry("Zoho",       "https://careers.zohocorp.com/jobs/Careers"));
        portals.add(Map.entry("CRED",       "https://careers.cred.club/"));
        portals.add(Map.entry("Groww",      "https://groww.in/careers"));
        portals.add(Map.entry("Meesho",     "https://meesho.io/jobs"));
        portals.add(Map.entry("Zepto",      "https://www.zepto.com/careers"));

        // ── IT/Services Giants ──────────────────────────────────────────
        portals.add(Map.entry("Infosys",    "https://career.infosys.com/joblist?searchPositionName=" + encodedRole));
        portals.add(Map.entry("TCS",        "https://www.tcs.com/careers/search-apply-jobs"));
        portals.add(Map.entry("Wipro",      "https://careers.wipro.com/careers-home/jobs?keyword=" + encodedRole));
        portals.add(Map.entry("Cognizant",  "https://careers.cognizant.com/global/en/search-results?keywords=" + encodedRole));
        portals.add(Map.entry("HCLTech",    "https://www.hcltech.com/careers/search-jobs?keyword=" + encodedRole));

        // ── Global MNCs with India offices ──────────────────────────────
        portals.add(Map.entry("Google",     "https://careers.google.com/jobs/results/?q=" + encodedRole + "&location=India"));
        portals.add(Map.entry("Microsoft",  "https://jobs.careers.microsoft.com/global/en/search?q=" + encodedRole + "&l=en_us&pg=1&pgSz=20&o=Relevance&flt=true"));
        portals.add(Map.entry("Amazon",     "https://www.amazon.jobs/en/search?base_query=" + encodedRole + "&loc_query=India"));
        portals.add(Map.entry("Atlassian",  "https://www.atlassian.com/company/careers/all-jobs?search=" + encodedRole + "&team=Engineering"));
        portals.add(Map.entry("GitLab",     "https://about.gitlab.com/jobs/all-jobs/?search=" + encodedRole));

        return portals;
    }

    /**
     * Search all company portals and return job matches.
     * For each company, we fetch their jobs page and look for matching positions.
     */
    public List<JobMatch> searchCareerPortals(UserProfile profile) {
        String role        = getRole(profile);
        String encodedRole = encode(role);
        List<Map.Entry<String, String>> portals = buildPortalList(role, encodedRole);

        List<JobMatch> jobs = new ArrayList<>();

        for (Map.Entry<String, String> portal : portals) {
            try {
                List<JobMatch> found = scrapePortal(portal.getKey(), portal.getValue(), role);
                jobs.addAll(found);
                System.out.println("[CareerPortal] " + portal.getKey() + " → " + found.size() + " jobs");
            } catch (Exception e) {
                System.err.println("[CareerPortal] " + portal.getKey() + " failed: " + e.getMessage());
            }
        }

        return jobs;
    }

    /**
     * Generic scraper — fetches a career page and extracts job listings.
     * Each company structures their page differently, so we try multiple approaches.
     */
    private List<JobMatch> scrapePortal(String company, String url, String roleKeyword) {
        List<JobMatch> jobs = new ArrayList<>();
        try {
            Document doc = Jsoup.connect(url)
                .userAgent(USER_AGENT)
                .timeout(TIMEOUT_MS)
                .get();

            // Strategy 1: find job listing links that contain role keywords
            Elements links = doc.select("a[href]");
            for (Element link : links) {
                if (jobs.size() >= 5) break;

                String text = link.text().trim();
                String href = link.attr("abs:href");

                if (text.isBlank() || href.isBlank()) continue;
                if (text.length() < 4 || text.length() > 120) continue;

                // Check if this link looks like a job listing matching our role
                boolean titleMatch = containsJobKeyword(text.toLowerCase(), roleKeyword.toLowerCase());
                boolean hrefIsJob  = href.contains("job") || href.contains("career")
                                  || href.contains("position") || href.contains("opening");

                if (titleMatch || hrefIsJob) {
                    JobMatch job = new JobMatch();
                    job.setSource("career-portal");
                    job.setTitle(text);
                    job.setCompany(company);
                    job.setLocation("India");
                    job.setApplyUrl(href);
                    job.setSalaryRange("Not disclosed");
                    job.setJobDescription("");
                    job.setPostedDate(java.time.Instant.now().toString());
                    jobs.add(job);
                }
            }

            // Strategy 2: if no links found, look for job title text in common patterns
            if (jobs.isEmpty()) {
                String[] jobSelectors = {
                    ".job-title", ".position-title", ".listing-title",
                    "[class*=job-title]", "[class*=position]", "[class*=opening]",
                    "h2", "h3", "li"
                };
                for (String sel : jobSelectors) {
                    Elements els = doc.select(sel);
                    for (Element el : els) {
                        if (jobs.size() >= 5) break;
                        String text = el.text().trim();
                        if (containsJobKeyword(text.toLowerCase(), roleKeyword.toLowerCase())) {
                            JobMatch job = new JobMatch();
                            job.setSource("career-portal");
                            job.setTitle(text.length() > 80 ? text.substring(0, 80) : text);
                            job.setCompany(company);
                            job.setLocation("India");
                            job.setApplyUrl(url);  // link to careers page
                            job.setSalaryRange("Not disclosed");
                            job.setJobDescription("");
                            job.setPostedDate(java.time.Instant.now().toString());
                            jobs.add(job);
                        }
                    }
                    if (!jobs.isEmpty()) break;
                }
            }

            // Strategy 3: if still nothing, add a "View All Jobs" card for the company
            // This ensures user can always click through to the company page
            if (jobs.isEmpty()) {
                JobMatch fallback = new JobMatch();
                fallback.setSource("career-portal");
                fallback.setTitle(roleKeyword + " — View Openings");
                fallback.setCompany(company);
                fallback.setLocation("India");
                fallback.setApplyUrl(url);
                fallback.setSalaryRange("Not disclosed");
                fallback.setJobDescription("Click Apply Now to view current " + roleKeyword
                    + " openings at " + company + ".");
                fallback.setPostedDate(java.time.Instant.now().toString());
                jobs.add(fallback);
            }

        } catch (Exception e) {
            // Add a fallback card so the company still shows in results
            JobMatch fallback = new JobMatch();
            fallback.setSource("career-portal");
            fallback.setTitle(roleKeyword + " — View Openings");
            fallback.setCompany(company);
            fallback.setLocation("India");
            fallback.setApplyUrl(url);
            fallback.setSalaryRange("Not disclosed");
            fallback.setJobDescription("Visit " + company + " careers page for current openings.");
            fallback.setPostedDate(java.time.Instant.now().toString());
            jobs.add(fallback);
        }
        return jobs;
    }

    private boolean containsJobKeyword(String text, String role) {
        // Check if text contains any word from the role
        String[] roleWords = role.split("\\s+");
        int matchCount = 0;
        for (String word : roleWords) {
            if (word.length() > 2 && text.contains(word)) matchCount++;
        }
        return matchCount > 0;
    }

    private String getRole(UserProfile profile) {
        if (profile.getTargetRoles() != null && !profile.getTargetRoles().isEmpty())
            return profile.getTargetRoles().get(0);
        return "Full Stack Developer";
    }

    private String encode(String text) {
        try {
            return java.net.URLEncoder.encode(text, java.nio.charset.StandardCharsets.UTF_8);
        } catch (Exception e) {
            return text.replace(" ", "+");
        }
    }
}