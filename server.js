const express = require("express");
const convert = require("xml-js");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.text({ type: "application/xml" }));
app.use(express.static("public"));

app.post("/convert", (req, res) => {
  const { data } = req.body;
  const result = data.toUpperCase();
  res.json({ result });
});

function jsonToXML(obj, rootTag = "alumne") {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<${rootTag}>\n`;
  for (const key in obj) {
    xml += `  <${key}>${obj[key]}</${key}>\n`;
  }
  xml += `</${rootTag}>`;
  return xml;
}

function xmlToJson(xmlString) {
  const result = {};
  const innerMatch = xmlString.match(/<\w[^>]*>([\s\S]*)<\/\w+>\s*$/);
  if (!innerMatch) return result;
  const inner = innerMatch[1];
  const tagRegex = /<(\w+)>(.*?)<\/\1>/g;
  let match;
  while ((match = tagRegex.exec(inner)) !== null) {
    const key = match[1];
    const value = isNaN(match[2]) ? match[2] : Number(match[2]);
    result[key] = value;
  }
  return result;
}

app.post("/json-to-xml", (req, res) => {
  try {
    const xml = jsonToXML(req.body);
    res.type("text").send(xml);
  } catch (e) {
    res.status(400).send("Error: JSON no vàlid");
  }
});

app.post("/xml-to-json", (req, res) => {
  try {
    const json = xmlToJson(req.body);
    res.json(json);
  } catch (e) {
    res.status(400).send("Error: XML no vàlid");
  }
});

app.post("/json-to-xml-v2", (req, res) => {
  try {
    const result = convert.json2xml(JSON.stringify(req.body), { compact: true, spaces: 4 });
    res.type("text").send(result);
  } catch (e) {
    res.status(400).send("Error: JSON no vàlid");
  }
});

app.post("/xml-to-json-v2", (req, res) => {
  try {
    const result = convert.xml2json(req.body, { compact: true, spaces: 4 });
    res.type("application/json").send(result);
  } catch (e) {
    res.status(400).send("Error: XML no vàlid");
  }
});

app.post("/convertPokemon", async (req, res) => {
  try {
    const name = req.body.data;
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    const pokemonJson = await response.json();
    const result = convert.json2xml(JSON.stringify(pokemonJson), { compact: true, spaces: 4 });
    res.json({ result });
  } catch (e) {
    res.status(400).send("Error: Pokémon no trobat");
  }
});

app.listen(PORT, () => {
  console.log(`Servidor a http://localhost:${PORT}`);
});