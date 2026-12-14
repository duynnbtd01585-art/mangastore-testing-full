package com.mangastore.ui.base;

import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.MediaEntityBuilder;
import com.mangastore.server.MangaStoreApp;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;
import org.testng.ITestResult;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.AfterSuite;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.BeforeSuite;

import java.lang.reflect.Method;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Base class for all Selenium WebDriver + TestNG UI tests.
 * Manages embedded MangaStoreApp HTTP server, browser lifecycle, and ExtentReports logging.
 */
public abstract class BaseUiTest {

    private static MangaStoreApp server;
    protected static String baseUrl;
    private static ExtentReports extent;

    private final ThreadLocal<WebDriver> driverThread = new ThreadLocal<>();
    private final ThreadLocal<ExtentTest> testThread = new ThreadLocal<>();

    @BeforeSuite(alwaysRun = true)
    public void startApplicationAndReports() throws Exception {
        if (server == null) {
            Path webRoot = MangaStoreApp.resolveWebRoot();
            server = new MangaStoreApp(0, webRoot);
            int port = server.start();
            baseUrl = "http://localhost:" + port;
        }
        extent = ExtentManager.getInstance();
    }

    @BeforeMethod(alwaysRun = true)
    public void setUpTest(Method method) {
        WebDriver driver = WebDriverFactory.createDriver();
        driverThread.set(driver);

        String testName = getClass().getSimpleName() + "." + method.getName();
        ExtentTest extentTest = extent.createTest(testName);
        testThread.set(extentTest);
    }

    @AfterMethod(alwaysRun = true)
    public void tearDownTest(ITestResult result) {
        ExtentTest extentTest = testThread.get();
        WebDriver driver = driverThread.get();

        try {
            if (extentTest != null) {
                if (result.getStatus() == ITestResult.FAILURE) {
                    extentTest.fail(result.getThrowable());
                    attachScreenshot(driver, extentTest, result.getName());
                } else if (result.getStatus() == ITestResult.SKIP) {
                    extentTest.skip("Test skipped: " + result.getThrowable());
                } else {
                    extentTest.pass("Test passed successfully");
                }
            }
        } finally {
            if (driver != null) {
                driver.quit();
            }
            driverThread.remove();
            testThread.remove();
        }
    }

    @AfterSuite(alwaysRun = true)
    public void stopApplicationAndFlushReports() {
        ExtentManager.flushReports();
        if (server != null) {
            server.stop();
            server = null;
        }
    }

    protected WebDriver getDriver() {
        return driverThread.get();
    }

    protected ExtentTest getExtentTest() {
        return testThread.get();
    }

    private void attachScreenshot(WebDriver driver, ExtentTest extentTest, String testName) {
        if (!(driver instanceof TakesScreenshot screenshotDriver)) {
            return;
        }
        try {
            Path screenshotDir = Paths.get("target", "reports", "screenshots");
            Files.createDirectories(screenshotDir);
            byte[] bytes = screenshotDriver.getScreenshotAs(OutputType.BYTES);
            Path imgPath = screenshotDir.resolve(testName + "_" + System.currentTimeMillis() + ".png");
            Files.write(imgPath, bytes);
            extentTest.info("Failure screenshot",
                    MediaEntityBuilder.createScreenCaptureFromPath("screenshots/" + imgPath.getFileName()).build());
        } catch (Exception ignored) {
            // Do not mask original test failure if screenshot capture fails.
        }
    }
}
