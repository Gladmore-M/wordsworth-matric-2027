// ==========================================
// VIVA WORDSWORTH - MATRIC 2027
// Website functionality
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const designInput = document.getElementById("design");
    const submitButton = document.querySelector(".submit-button");

    // Make sure the required elements exist
    if (!submitButton) {
        console.log("Submit button not found.");
        return;
    }

    // ==========================================
    // DESIGN SUBMISSION
    // ==========================================

    submitButton.addEventListener("click", function (event) {

        event.preventDefault();

        const name = nameInput ? nameInput.value.trim() : "";
        const email = emailInput ? emailInput.value.trim() : "";
        const design = designInput ? designInput.files[0] : null;

        // Check name
        if (name === "") {
            alert("Please enter your full name.");
            return;
        }

        // Check email
        if (email === "") {
            alert("Please enter your email address.");
            return;
        }

        // Check design
        if (!design) {
            alert("Please choose your design before submitting.");
            return;
        }

        // Make sure it is an image
        if (!design.type.startsWith("image/")) {
            alert("Please upload an image file.");
            return;
        }

        // Save basic submission information
        const submission = {
            name: name,
            email: email,
            fileName: design.name,
            date: new Date().toLocaleString()
        };

        // Get previous submissions
        let submissions =
            JSON.parse(localStorage.getItem("wordworthSubmissions")) || [];

        // Add new submission
        submissions.push(submission);

        // Save submissions
        localStorage.setItem(
            "wordworthSubmissions",
            JSON.stringify(submissions)
        );

        // Success message
        alert(
            "🎉 Design submitted successfully!\n\n" +
            "Thank you, " + name + "!"
        );

        // Clear the form
        if (nameInput) nameInput.value = "";
        if (emailInput) emailInput.value = "";
        if (designInput) designInput.value = "";

    });


    // ==========================================
    // IMAGE PREVIEW
    // ==========================================

    if (designInput) {

        designInput.addEventListener("change", function () {

            const file = designInput.files[0];

            if (!file) return;

            if (!file.type.startsWith("image/")) {
                alert("Please select an image.");
                designInput.value = "";
                return;
            }

            console.log("Selected design:", file.name);

        });

    }

});
