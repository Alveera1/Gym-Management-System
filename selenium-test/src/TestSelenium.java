import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

public class TestSelenium {
    public static void main(String[] args) {

        // 🔹 Setup ChromeDriver
        System.setProperty("webdriver.chrome.driver", "C:\\drivers\\chromedriver.exe");

        WebDriver driver = new ChromeDriver();

        // 🔹 Open Signup Page
        driver.get("http://localhost:3000/signup");

        driver.manage().window().maximize();

        try {
            Thread.sleep(3000);
        } catch (Exception e) {}

        // 🔹 Fill Signup Form

        // Full Name
        driver.findElement(By.xpath("//input[@placeholder='John Smith']"))
              .sendKeys("Test User 1");

        // Email (use unique email each time)
        driver.findElement(By.xpath("//input[@type='email']"))
              .sendKeys("testuser" + System.currentTimeMillis() + "@gmail.com");

        // Password
        driver.findElement(By.xpath("(//input[@type='password'])[1]"))
              .sendKeys("123456");

        // Confirm Password
        driver.findElement(By.xpath("(//input[@type='password'])[2]"))
              .sendKeys("123456");

        // 🔹 Click Create Account
        driver.findElement(By.xpath("//button[contains(text(),'Create Account')]"))
              .click();

        try {
            Thread.sleep(4000);
        } catch (Exception e) {}

        // 🔹 VERIFY SUCCESS
        String currentUrl = driver.getCurrentUrl();

        if (currentUrl.contains("dashboard") || currentUrl.contains("login")) {
            System.out.println("Signup Successful ");
        } else {
            System.out.println("Signup Failed ");
        }

        try {
            Thread.sleep(5000);
        } catch (Exception e) {}

        driver.quit();
    }
}