package com.mangastore.ui.base;

import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;
import com.aventstack.extentreports.reporter.configuration.Theme;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Thread-safe singleton managing ExtentReports HTML output at target/reports/ExtentReport.html.
 */
public final class ExtentManager {

    private static ExtentReports extent;

    private ExtentManager() {
    }

    public static synchronized ExtentReports getInstance() {
        if (extent == null) {
            try {
                Path reportDir = Paths.get("target", "reports");
                Files.createDirectories(reportDir);
                Path reportFile = reportDir.resolve("ExtentReport.html");

                ExtentSparkReporter spark = new ExtentSparkReporter(reportFile.toFile());
                spark.config().setTheme(Theme.STANDARD);
                spark.config().setDocumentTitle("MangaStore - Automation Test Report");
                spark.config().setReportName("Kiem Thu Nang Cao Cung AI - Selenium & TestNG Report");
                spark.config().setEncoding("UTF-8");

                extent = new ExtentReports();
                extent.attachReporter(spark);
                extent.setSystemInfo("Project", "MangaStore (Website Ban Truyen Giay)");
                extent.setSystemInfo("Framework", "Selenium WebDriver + TestNG + POM");
                extent.setSystemInfo("OS", System.getProperty("os.name"));
                extent.setSystemInfo("Java Version", System.getProperty("java.version"));
            } catch (Exception e) {
                throw new RuntimeException("Không thể khởi tạo ExtentReports", e);
            }
        }
        return extent;
    }

    public static synchronized void flushReports() {
        if (extent != null) {
            extent.flush();
        }
    }
}
