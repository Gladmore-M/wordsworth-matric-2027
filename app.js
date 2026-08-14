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


// ==========================================
// SUBMIT DESIGN
// ==========================================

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


      // Create unique filename

      const fileName =
        Date.now() +
        "-" +
        Math.random().toString(36).substring(2, 8) +
        "-" +
        file.name.replace(/[^a-zA-Z0-9._-]/g, "_");


      // Upload image

      const { error: uploadError } =
        await db.storage
          .from("designs")
          .upload(fileName, file);


      if (uploadError) {
        throw uploadError;
      }


      // Get public image URL

      const { data: publicData } =
        db.storage
          .from("designs")
          .getPublicUrl(fileName);


      const imageUrl = publicData.publicUrl;


      // Save submission

      const { error: databaseError } =
        await db
          .from("submissions")
          .insert({
            name: name,
            email: email,
            image_url: imageUrl,
            votes: 0
          });


      if (databaseError) {
        throw databaseError;
      }


      alert("🎉 Your design has been submitted successfully!");

      nameInput.value = "";
      emailInput.value = "";
      designInput.value = "";


      // Reload gallery

      loadDesigns();

    }

    catch (error) {

      console.error(error);

      alert(
        "❌ Submission failed.\n\n" +
        error.message
      );

    }

    finally {

      submitButton.disabled = false;
      submitButton.textContent = "📤 Submit Design";

    }

  });

}


// ==========================================
// LOAD DESIGNS
// ==========================================

async function loadDesigns() {

  const gallery = document.querySelector(".gallery");

  if (!gallery) {
    return;
  }


  const { data, error } =
    await db
      .from("submissions")
      .select("*")
      .order("created_at", {
        ascending: false
      });


  if (error) {

    console.error("Gallery error:", error);

    return;

  }


  gallery.innerHTML = "";


  if (data.length === 0) {

    gallery.innerHTML = `
      <p style="text-align:center;">
        No designs have been submitted yet.
      </p>
    `;

    return;

  }


  data.forEach(function (submission) {

    const card = document.createElement("div");

    card.className = "card";


    card.innerHTML = `

      <div class="design-image">

        <img
          src="${submission.image_url}"
          alt="Student design"
          style="
            width:100%;
            height:100%;
            object-fit:cover;
          "
        >

      </div>


      <div class="card-content">

        <h3>
          Design #${submission.id}
        </h3>


        <p class="student">
          Submitted by ${escapeHtml(submission.name)}
        </p>


        <div class="vote-count">

          ❤️ ${submission.votes || 0} votes

        </div>


        <button
          class="vote-button"
          onclick="voteForDesign(${submission.id})">

          ❤️ Vote

        </button>

      </div>

    `;


    gallery.appendChild(card);

  });

}


// ==========================================
// BASIC HTML SAFETY
// ==========================================

function escapeHtml(text) {

  const div = document.createElement("div");

  div.textContent = text;

  return div.innerHTML;

}


// ==========================================
// VOTING PLACEHOLDER
// ==========================================


async function voteForDesign(id) {

  const voterId = getVoterId();

  const { error } = await db
    .from("votes")
    .insert({
      design_id: id,
      voter_id: voterId
    });

  if (error) {

    if (error.code === "23505") {
      alert("🗳️ You have already voted for this design.");
    } else {
      console.error(error);
      alert("❌ Vote failed.\n\n" + error.message);
    }

    return;
  }

  // Increase the visible vote count
  const { data: design, error: fetchError } = await db
    .from("submissions")
    .select("votes")
    .eq("id", id)
    .single();

  if (fetchError) {
    console.error(fetchError);
    return;
  }

  const newVoteCount = (design.votes || 0) + 1;

  const { error: updateError } = await db
    .from("submissions")
    .update({
      votes: newVoteCount
    })
    .eq("id", id);

  if (updateError) {
    console.error(updateError);
    alert("Vote was recorded, but the count could not be updated.");
    return;
  }

  alert("❤️ Vote recorded!");

  loadDesigns();
}


// ==========================================
// TEMPORARY TEST VOTER ID
// ==========================================

function getVoterId() {

  let voterId = localStorage.getItem("wordsworthVoterId");

  if (!voterId) {

    voterId =
      "voter-" +
      Date.now() +
      "-" +
      Math.random().toString(36).substring(2, 12);

    localStorage.setItem(
      "wordsworthVoterId",
      voterId
    );
  }

  return voterId;
}

// ==========================================
// START
// ==========================================

loadDesigns();
