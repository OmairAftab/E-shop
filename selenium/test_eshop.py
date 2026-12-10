import os
import pytest

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait


BASE_URL = os.getenv("BASE_URL", "http://eshop-frontend")


@pytest.fixture
def browser():
    options = Options()
    options.add_argument("--headless")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1920,1080")

    driver = webdriver.Chrome(options=options)
    yield driver
    driver.quit()


def test_homepage_loads(browser):
    browser.get(BASE_URL)

    WebDriverWait(browser, 30).until(
        lambda driver: "Pak MultiVendor Store"
        in driver.find_element(By.ID, "root").text
    )

    assert browser.current_url.rstrip("/") == BASE_URL.rstrip("/")
    assert "Pak MultiVendor Store" in browser.find_element(
        By.ID, "root"
    ).text


def test_login_page_elements(browser):
    browser.get(f"{BASE_URL}/login")

    password_field = WebDriverWait(browser, 20).until(
        lambda driver: driver.find_element(By.NAME, "password")
    )

    sign_in_button = browser.find_element(
        By.CSS_SELECTOR, "button[type='submit']"
    )

    assert password_field.is_displayed()
    assert sign_in_button.is_displayed()
    assert sign_in_button.text.strip() == "Sign in"
