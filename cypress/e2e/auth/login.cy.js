describe("Authentication", () => {
  it("logs in with valid credentials", () => {
    // Add authorized test credentials and the login flow before enabling.
    cy.visit("http://localhost:8080/web/index.php/auth/login");
  });
});
