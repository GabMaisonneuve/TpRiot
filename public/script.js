const urlParams = new URLSearchParams(window.location.search);
const ticker = urlParams.get("ticker");

//console.log(ticker);
fetch(`/data/${ticker}`)
  .then((res) => res.json())
  .then((data) => {
    const container = document.getElementById("data-container");
    //console.log(data);
    const timeSeries = data["Time Series (5min)"];

    if (!timeSeries) {
      container.innerHTML = data["error"];
      return;
    }
    const entries = Object.entries(timeSeries).slice(0, 25);
    container.innerHTML = `
                <h2>${ticker.toUpperCase()}</h2>
                <ul>
                    ${entries
                      .map(
                        ([time, value]) => `
                        <li><strong>${time}</strong> - Open: ${value["1. open"]}, Close: ${value["4. close"]}</li>
                        `
                      )
                      .join("")}
                </ul>
            `;
  })
  .catch((err) => {
    document.getElementById("data-container").innerText = "Error loading data";
  });

//Pour les informations de compte
fetch("/account/Melkko/NA1")
  .then((res) => res.json())
  .then((data) => {
    document.getElementById(
      "riotName"
    ).textContent = `${data.gameName}#${data.tagLine}`;
    document.getElementById("puuid").textContent = data.puuid;
    document.getElementById("accountId").textContent = data.accountId || "N/A";
  });

//Pour le niveau du compte
fetch(
  "lol/summoner/1DQwqDxSr270rmpN8eNo5uwOmIYYD6o07gO7FNHyZZO5hd0P1ICvTHNttuzHm7bO3VLiaM7fcAVdQw"
)
  .then((res) => res.json())
  .then((data) => {
    document.getElementById("summonerLevel").textContent = data.summonerLevel;
  });

//Pour la rotation des champions
fetch("/champion-rotations")
  .then((res) => res.json())
  .then((data) => {
    const champContainer = document.getElementById("champion-rotations");
    champContainer.innerHTML = `
      <h2 class="inline-flex items-center justify-center rounded-md bg-indigo-500 px-3 py-1 shadow-md">Champion Rotations</h2>
      <br>
      <p><span class="inline-flex items-center justify-center rounded-md bg-indigo-500 px-3 py-1 shadow-md">Free Champions: </span> ${data.freeChamps.join(
        ", "
      )}</p>
      <br>
      <p> <span class="inline-flex items-center justify-center rounded-md bg-indigo-500 px-3 py-1 shadow-md">Free Champions for New Players: </span> ${data.freeNewPlayerChamps.join(
        ", "
      )}</p>
      <p>Max New Player Level: ${data.maxNewPlayerLevel}</p>
    `;
  })
  .catch((err) => console.error("Error fetching champion rotations:", err));

//Pour le status des serveurs
fetch("/status")
  .then((res) => res.json())
  .then((data) => {
    const statusContainer = document.getElementById("status-container");

    // Si les serveurs on des problèmes
    if (data.incidents && data.incidents.length > 0) {
      const issues = data.incidents
        .map((incident) => {
          // On choisis la langue anglaise ici
          const title = incident.titles.find((t) => t.locale === "en_US");
          return `<li>${title.content}</li>`;
        })
        .join("");

      statusContainer.innerHTML = `
        <h2>Riot Server Status</h2>
        <ul>${issues}</ul>
      `;
    } else {
      statusContainer.innerHTML = `
        <h2 class="inline-flex items-center justify-center rounded-md bg-indigo-500 px-3 py-1 shadow-md">Riot Server Status</h2>
        <br>
        <p>No issues detected ✅</p>
      `;
    }
  });
