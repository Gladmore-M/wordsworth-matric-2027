const SUPABASE_URL = "https://ngibsxqcyztotpajvfak.supabase.co";
const SUPABASE_KEY = "sb_publishable_2Y6s7_6yhNiX8Efdmzrz7g_tTRV6pFF";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const designInput = document.getElementById("design");
const submitButton = document.querySelector(".submit-button");

if (submitButton) {

  submitButton.addEventListener("click", async function () {

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const file = designInput.files[0];

    if (!name || !email || !file) {
      alert("Please enter your name, email and choose a design.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please choose an image file.");
      return;
    }

    try {

      submitButton.disabled = true;
      submitButton.textContent = "⏳ Uploading...";

      const fileName =
        Date.now() +
        "-" +
        Math.random().toString(36).substring(2, 8) +
        "-" +
        file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      // Upload image
      const { error: uploadError } = await db.storage
        .from("designs")
        .upload(fileName, file);

      if (uploadError) {
        throw uploadError;
      }

      // Get image URL
      const { data: publicData } = db.storage
        .from("designs")
        .getPublicUrl(fileName);

      // Save submission
      const { error: databaseError } = await db
        .from("submissions")
        .insert({
          name: name,
          email: email,
          image_url: publicData.publicUrl,
          votes: 0
        });

      if (databaseError) {
        throw databaseError;
      }

      alert("🎉 Your design has been submitted successfully!");

      nameInput.value = "";
      emailInput.value = "";
      designInput.value = "";

    } catch (error) {

      console.error(error);

      alert(
        "❌ Submission failed.\n\n" +
        error.message
      );

    } finally {

      submitButton.disabled = false;
      submitButton.textContent = "📤 Submit Design";

    }

  });

}
