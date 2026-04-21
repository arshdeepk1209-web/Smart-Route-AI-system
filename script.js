document.addEventListener("DOMContentLoaded", () => {

  const map = L.map('map').setView([30.74, 76.72], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  // 🚗 Car icon
  const carIcon = L.icon({
    iconUrl: 'car.png',
    iconSize: [60, 30],
    iconAnchor: [30, 15]
  });

  let carMarker;
  let currentPolyline;

  // 📍 Node coordinates
  const coords = {
    "1":[30.741,76.784],
    "2":[30.769,76.758],
    "3":[30.704,76.707],
    "4":[30.836,76.647],
    "5":[30.702,76.812],
    "6":[30.716,76.729],
    "7":[30.719,76.735],
    "8":[30.752,76.742],
    "9":[30.707,76.693],
    "10":[30.819,76.690]
  };

  document.getElementById("runBtn").addEventListener("click", async () => {

    const start = document.getElementById("startInput").value.trim();
    const end = document.getElementById("endInput").value.trim();
    const algo = document.getElementById("algoSelect").value;

    const output = document.getElementById("output");

    if (!coords[start] || !coords[end]) {
      output.innerText = "❌ Invalid start or end node!";
      return;
    }

    try {
      // 🔥 Call backend (Flask)
      const response = await fetch("/route", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ start, end, algo })
      });

      const result = await response.json();

      if (!result.path || result.path.length === 0) {
        output.innerText = "❌ No path found!";
        return;
      }

      // Convert node path → coordinates
      const routeCoords = result.path.map(node => coords[node]);

      // Remove old route + car
      if (currentPolyline) map.removeLayer(currentPolyline);
      if (carMarker) map.removeLayer(carMarker);

      // 🎨 Color based on algorithm
      const color = algo === "dfs" ? "red" : "blue";

      // Draw route
      currentPolyline = L.polyline(routeCoords, { color }).addTo(map);
      map.fitBounds(currentPolyline.getBounds());

      // 📊 Output display
      if (algo === "dfs") {
        output.innerHTML = `
          <span style="color:red;">
            🔴 DFS Path (Not Optimal): ${result.path.join(" → ")}
          </span>
        `;
      } else {
        output.innerHTML = `
          <span style="color:blue;">
            🔵 Shortest Path: ${result.path.join(" → ")} 
            <br> Distance: ${result.distance}
          </span>
        `;
      }

      // 🚗 Animate car
      animateCar(routeCoords);

    } catch (error) {
      output.innerText = "⚠️ Error connecting to server!";
      console.error(error);
    }

  });


  // 🚗 Car Animation
  function animateCar(routeCoords) {

    carMarker = L.marker(routeCoords[0], {
      icon: carIcon,
      rotationAngle: 0
    }).addTo(map);

    let segment = 0;
    let progress = 0;
    const speed = 0.01;

    function step() {
      if (segment < routeCoords.length - 1) {

        const from = routeCoords[segment];
        const to = routeCoords[segment + 1];

        const lat = from[0] + (to[0] - from[0]) * progress;
        const lng = from[1] + (to[1] - from[1]) * progress;

        carMarker.setLatLng([lat, lng]);

        // Rotate car
        const dx = to[1] - from[1];
        const dy = to[0] - from[0];
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        carMarker.setRotationAngle(angle);

        progress += speed;

        if (progress >= 1) {
          progress = 0;
          segment++;
        }

        requestAnimationFrame(step);
      }
    }

    step();
  }

});
