import { db } from './firebase-config.js';
import { ref, get, child, update, onValue, runTransaction, serverTimestamp } from "firebase/database";

const submissionForm = document.getElementById('submission-form');
const statusMessage = document.getElementById('status-message');
const rankingList = document.getElementById('ranking-list');
const submitBtn = document.getElementById('submit-btn');

// --- Helper Functions ---

function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = type === 'success' ? 'status-success' : 'status-error';
    statusMessage.classList.add('show');

    // Hide after 3 seconds
    setTimeout(() => {
        statusMessage.classList.remove('show');
    }, 3000);
}

function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading ? 'Checking...' : 'Submit';
}

// --- Submission Logic ---

submissionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setLoading(true);

    const studentId = document.getElementById('student-id').value.trim();
    const studentName = document.getElementById('student-name').value.trim();
    const answerCode = document.getElementById('answer-code').value.trim();

    if (!studentId || !studentName || !answerCode) {
        showStatus("Please fill in all fields.", "error");
        setLoading(false);
        return;
    }

    try {
        // 1. Validate Student (Optional: Check if student exists in DB)
        const studentRef = ref(db, `rankscore/students/${studentId}`);
        const studentSnapshot = await get(studentRef);

        if (!studentSnapshot.exists()) {
            showStatus("Student number not found in the list.", "error");
            setLoading(false);
            return;
        }

        const storedName = studentSnapshot.val();
        if (storedName !== studentName) {
            showStatus(`Name does not match student number. (Expected: ${storedName})`, "error");
            setLoading(false);
            return;
        }

        // 2. Check Answer
        const answerRef = ref(db, `rankscore/correct_answers/${answerCode}`);
        const answerSnapshot = await get(answerRef);

        if (!answerSnapshot.exists()) {
            showStatus("Incorrect code.", "error");
            setLoading(false);
            return;
        }

        // 3. Check if already submitted
        const submissionRef = ref(db, `rankscore/submissions/${studentId}/${answerCode}`);
        const submissionSnapshot = await get(submissionRef);

        if (submissionSnapshot.exists()) {
            showStatus("Already submitted.", "error");
            setLoading(false);
            return;
        }

        // 4. Register Submission & Update Score
        const scoreRef = ref(db, `rankscore/scores/${studentId}`);

        await runTransaction(scoreRef, (currentData) => {
            if (currentData === null) {
                return {
                    name: studentName,
                    score: 1,
                    last_submission_time: serverTimestamp()
                };
            } else {
                return {
                    ...currentData,
                    score: (currentData.score || 0) + 1,
                    last_submission_time: serverTimestamp()
                };
            }
        });

        const updates = {};
        updates[`rankscore/submissions/${studentId}/${answerCode}`] = true;
        await update(ref(db), updates);

        showStatus("Registered.", "success");
        document.getElementById('answer-code').value = ''; // Clear answer field

    } catch (error) {
        console.error("Error processing submission:", error);
        showStatus("An error occurred. Please try again.", "error");
    } finally {
        setLoading(false);
    }
});

// --- Ranking Logic ---

const scoresRef = ref(db, 'rankscore/scores');
onValue(scoresRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) {
        rankingList.innerHTML = '<li class="ranking-item" style="justify-content: center; color: var(--text-secondary);">No submissions yet.</li>';
        return;
    }

    // Convert object to array
    const rankingArray = Object.keys(data).map(key => ({
        id: key,
        ...data[key]
    }));

    // Sort by Score (Desc) -> Time (Asc)
    rankingArray.sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score; // Higher score first
        }
        return a.last_submission_time - b.last_submission_time; // Earlier time first
    });

    // Render
    rankingList.innerHTML = '';
    rankingArray.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'ranking-item';

        // Add trophy icon for top 3
        let rankDisplay = `<span class="rank">${index + 1}</span>`;
        if (index === 0) rankDisplay = `<span class="rank">🥇</span>`;
        if (index === 1) rankDisplay = `<span class="rank">🥈</span>`;
        if (index === 2) rankDisplay = `<span class="rank">🥉</span>`;

        li.innerHTML = `
      ${rankDisplay}
      <div class="student-info">
        <div>${item.name} <span style="font-size: 0.8em; color: var(--text-secondary);">(${item.id})</span></div>
      </div>
      <div class="score">${item.score} pts</div>
    `;
        rankingList.appendChild(li);
    });
});
