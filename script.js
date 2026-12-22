const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const badge = document.getElementById("emotionBadge");
const audio = document.getElementById("audioPlayer");

let currentEmotion = null;
let totalDetections = 0;

let emotionCounts = {
    happy: 0,
    sad: 0,
    angry: 0,
    neutral: 0,
    surprised: 0,
    fearful: 0,
    disgusted: 0
};

async function loadModels() {
    await faceapi.nets.tinyFaceDetector.loadFromUri("models");
    await faceapi.nets.faceExpressionNet.loadFromUri("models");
}

async function startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
}

async function init() {
    try {
        await loadModels();
    } catch (error) {
        badge.innerText = "Could not load the model. Refresh the page.";
        return;
    }

    try {
        await startCamera();
    } catch (error) {
        badge.innerText = "Allow camera access, then refresh";
    }
}

init();

video.addEventListener("loadedmetadata", () => {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
});

video.addEventListener("play", () => {
    detectEmotion();
});

async function detectEmotion() {

    const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224 }))
        .withFaceExpressions();

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (detection) {

        const { x, y, width, height } = detection.detection.box;
        const expressions = detection.expressions;

        const emotion = Object.keys(expressions).reduce((a, b) =>
            expressions[a] > expressions[b] ? a : b
        );

        const confidence = (expressions[emotion] * 100).toFixed(1);

        ctx.strokeStyle = "#00ffc8";
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, width, height);

        if (emotion !== currentEmotion) {

            currentEmotion = emotion;

            badge.innerText = `${emotion.toUpperCase()} (${confidence}%)`;
            document.body.className = emotion;

            totalDetections++;
            emotionCounts[emotion]++;

            document.getElementById("totalCount").innerText = totalDetections;

            const mostEmotion = Object.keys(emotionCounts).reduce((a, b) =>
                emotionCounts[a] > emotionCounts[b] ? a : b
            );

            document.getElementById("mostEmotion").innerText = mostEmotion;

            playSong(emotion);
            updateChart();
        }

    } else {
        badge.innerText = "No Face Detected";
        audio.pause();
        currentEmotion = null;
    }

    requestAnimationFrame(detectEmotion);
}

function playSong(emotion) {

    const songs = {
        happy: "happy.mp3",
        sad: "sad.mp3",
        angry: "angry.mp3",
        neutral: "neutral.mp3",
        surprised: "surprised.mp3",
        fearful: "fearful.mp3",
        disgusted: "disgusted.mp3"
    };

    const file = songs[emotion];
    if (!file) return;

    const newSrc = `songs/${file}`;

    if (!audio.src.includes(file)) {
        audio.pause();
        audio.src = newSrc;
        audio.load();
        audio.play().catch(() => {});
    }
}

const ctxChart = document.getElementById("emotionChart").getContext("2d");

const emotionChart = new Chart(ctxChart, {
    type: "bar",
    data: {
        labels: Object.keys(emotionCounts),
        datasets: [{
            label: "Emotion Frequency",
            data: Object.values(emotionCounts),
            backgroundColor: "#00ffc8"
        }]
    },
    options: {
        maintainAspectRatio: false,
        color: "#fff",
        scales: {
            x: { ticks: { color: "#fff" } },
            y: { beginAtZero: true, ticks: { color: "#fff", precision: 0 } }
        }
    }
});

function updateChart() {
    emotionChart.data.datasets[0].data = Object.values(emotionCounts);
    emotionChart.update();
}
