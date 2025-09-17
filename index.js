const express = require("express");
const app = express();
const config = require("./config.js");
const request = require("request");
const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch");

app.use(express.static(path.join(__dirname, "public")));

app.get("/ticker=:id", (req, res) => {
  const ticker = req.params.id;

  var url = `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${ticker}&interval=5min&apikey=${config.API_KEY}`;

  request.get({ url, json: true }, (err, response, data) => {
    if (err || response.statusCode != 200) {
      return res.status(500).send("Error fetching data");
    }
    //console.log(data)
    fs.writeFile(`${ticker}.json`, JSON.stringify(data), (err) => {
      if (err) return res.status(500).send("Error saving file");
      res.redirect(`/view?ticker=${ticker}`);
    });
  });
});

app.get("/view", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/data/:id", (req, res) => {
  const filePath = `${__dirname}/${req.params.id}.json`;
  //console.log(filePath)
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) return res.status(404).send({ error: "Data not found" });
    res.json(JSON.parse(data));
  });
});

//Trouver le username, tagline et puuid d'un compte Riot avec son Riot ID
app.get("/account/:gameName/:tagLine", (req, res) => {
  const { gameName, tagLine } = req.params;

  const url = `https://americas.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(
    gameName
  )}/${encodeURIComponent(tagLine)}?api_key=${config.API_KEY}`;

  request.get({ url, json: true }, (error, response, data) => {
    if (error) {
      console.error("Request error:", error);
      return res.status(500).send("Error fetching Riot ID data");
    }

    if (response.statusCode !== 200) {
      console.error(
        "Non-200 status:",
        response.statusCode,
        "Response body:",
        data
      );
      return res.status(response.statusCode).send(data);
    }

    fs.writeFile(
      `riotid_${gameName}_${tagLine}.json`,
      JSON.stringify(data),
      (err) => {
        if (err) {
          console.error("Write error:", err);
          return res.status(500).send("Error saving file");
        }
        res.json(data);
      }
    );
  });
});

//Trouver le niveau d'un joueur avec son PUUID
app.get("/lol/summoner/:puuid", (req, res) => {
  const { puuid } = req.params;

  const url = `https://na1.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${puuid}?api_key=${config.API_KEY}`;

  request.get({ url, json: true }, (err, response, data) => {
    if (err || response.statusCode !== 200) {
      console.error("Error:", err || data);
      return res
        .status(response?.statusCode || 500)
        .send(data || "Error fetching data");
    }

    fs.writeFile(`lolSummoner_${puuid}.json`, JSON.stringify(data), (err) => {
      if (err) return res.status(500).send("Error saving file");
      res.json(data);
    });
  });
});

//Obtenir la rotation des champions gratuits de la semaine
app.get("/champion-rotations", async (req, res) => {
  try {
    const riotUrl = `https://na1.api.riotgames.com/lol/platform/v3/champion-rotations?api_key=${config.API_KEY}`;
    const riotRes = await fetch(riotUrl);
    const rotationData = await riotRes.json();

    const ddUrl =
      "https://ddragon.leagueoflegends.com/cdn/14.18.1/data/en_US/champion.json";
    const ddRes = await fetch(ddUrl);
    const champData = await ddRes.json();

    const champions = Object.values(champData.data);

    const freeChamps = rotationData.freeChampionIds.map((id) => {
      const champ = champions.find((c) => c.key === id.toString());
      return champ ? champ.name : `Unknown (${id})`;
    });

    const freeNewPlayerChamps = rotationData.freeChampionIdsForNewPlayers.map(
      (id) => {
        const champ = champions.find((c) => c.key === id.toString());
        return champ ? champ.name : `Unknown (${id})`;
      }
    );

    res.json({
      freeChamps,
      freeNewPlayerChamps,
      maxNewPlayerLevel: rotationData.maxNewPlayerLevel,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching champion rotation");
  }
});

//Voir si les services sont en ligne ou non
app.get("/status", (req, res) => {
  const url = `https://na1.api.riotgames.com/lol/status/v4/platform-data?api_key=${config.API_KEY}`;

  request.get({ url, json: true }, (err, response, data) => {
    if (err || response.statusCode !== 200) {
      return res.status(500).send("Error fetching data");
    }
    res.json(data);
  });
});

app.listen(config.PORT, () => {
  console.log("Connecté");
});
