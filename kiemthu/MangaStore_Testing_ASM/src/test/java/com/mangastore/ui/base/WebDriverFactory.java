package com.mangastore.ui.base;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.edge.EdgeDriver;
import org.openqa.selenium.edge.EdgeOptions;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.Duration;
import java.util.List;

/**
 * Factory creating headless WebDriver instances.
 * Supports Chrome (default on Linux/CI) and Microsoft Edge (auto-detected on Windows when Chrome is absent).
 */
public final class WebDriverFactory {

    private static final List<String> CHROME_PATHS = List.of(
            "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
            "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
            "/usr/bin/google-chrome",
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser"
    );

    private static final List<String> EDGE_PATHS = List.of(
            "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
            "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
    );

    private WebDriverFactory() {
    }

    public static WebDriver createDriver() {
        String requested = System.getProperty("browser", "auto").toLowerCase().trim();
        String defaultHeadless = "true".equalsIgnoreCase(System.getenv("CI")) ? "true" : "false";
        boolean headless = Boolean.parseBoolean(System.getProperty("headless", defaultHeadless));

        boolean useEdge;
        if ("edge".equals(requested)) {
            useEdge = true;
        } else if ("chrome".equals(requested)) {
            useEdge = false;
        } else {
            boolean hasChrome = CHROME_PATHS.stream().anyMatch(p -> Files.exists(Paths.get(p)));
            boolean hasEdge = EDGE_PATHS.stream().anyMatch(p -> Files.exists(Paths.get(p)));
            useEdge = !hasChrome && hasEdge;
        }

        WebDriver driver = useEdge ? createEdgeDriver(headless) : createChromeDriver(headless);
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(3));
        driver.manage().timeouts().pageLoadTimeout(Duration.ofSeconds(25));
        return driver;
    }

    private static WebDriver createChromeDriver(boolean headless) {
        ChromeOptions options = new ChromeOptions();
        if (headless) {
            options.addArguments("--headless=new");
        }
        options.addArguments(
                "--window-size=1440,900",
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu",
                "--remote-allow-origins=*"
        );
        return new ChromeDriver(options);
    }

    private static WebDriver createEdgeDriver(boolean headless) {
        EdgeOptions options = new EdgeOptions();
        if (headless) {
            options.addArguments("--headless=new");
        }
        options.addArguments(
                "--window-size=1440,900",
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu",
                "--remote-allow-origins=*"
        );
        return new EdgeDriver(options);
    }
}
