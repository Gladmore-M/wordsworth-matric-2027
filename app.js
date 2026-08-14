const SUPABASE_URL = "https://ngibsxqcyztotpajvfak.supabase.co";
const SUPABASE_KEY = "sb_publishable_2Y6s7_6yhNiX8Efdmzrz7g_tTRV6pFF";

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_KEY);

const form = document.querySelector("form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const designInput = document.getElementById("design");

if (form) {
  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const file = designInput.files[0];

    if (!name || !email || !file) {
      alert("Please enter your name, email and upload a design.");
      return;
    }

    try {
      const submitButton = form.querySelector(".submit-button");

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "⏳ Uploading...";
      }

      // Create a unique file name
      const fileName =
        Date.now() +
        "-" +
        Math.random().toString(36).substring(2, 8) +
        "-" +
        file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      // Upload image to Supabase Storage
      const { error: uploadError } = await db.storage
        .from("designs")
        .upload(fileName, file);

      if (uploadError) {
        throw uploadError;
      }

      // Get public image URL
      const { data: publicData } = db.storage
        .from("designs")
        .getPublicUrl(fileName);

      const imageUrl = publicData.publicUrl;

      // Save submission in database
      const { error: databaseError } = await db
        .from("submissions")
        .insert([
          {
            name: name,
            email: email,
            image_url: imageUrl,
            votes: 0
          }
        ]);

      if (databaseError) {
        throw databaseError;
      }

      alert("🎉 Your design has been submitted successfully!");

      form.reset();

    } catch (error) {
      console.error(error);
      alert("❌ Something went wrong. Please try again.");
    } finally {
      const submitButton = form.querySelector(".submit-button");

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "📤 Submit Design";
      }
    }
  });
}
