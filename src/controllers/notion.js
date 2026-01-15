const axios = require("axios");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const CLIENT_ID = process.env.NOTION_CLIENT_ID;
const CLIENT_SECRET = process.env.NOTION_CLIENT_SECRET;
const REDIRECT_URI = process.env.NOTION_REDIRECT_URI;

exports.connect = (req, res) => {
  const url = `https://api.notion.com/v1/oauth/authorize?owner=user&client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(
    REDIRECT_URI
  )}&response_type=code`;
  res.redirect(url);
};

exports.callback = async (req, res) => {
  const code = req.query.code;
  if (!code) return res.status(400).send("Missing code");
  try {
    const tokenRes = await axios.post(
      "https://api.notion.com/v1/oauth/token",
      {
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI
      },
      {
        headers: {
          Authorization:
            "Basic " +
            Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64"),
          "Content-Type": "application/json"
        }
      }
    );

    const { access_token, workspace_name } = tokenRes.data;
    // create user
    const user = await prisma.user.create({
      data: { notionAccessToken: access_token, notionWorkspaceName: workspace_name }
    });

    // return a simple page instructing next steps
    res.send(
      `Connected! Your user id: ${user.id}. Now call POST /api/notion/save-db with { userId, databaseId } to save target DB.`
    );
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).send("Error exchanging token");
  }
};

exports.saveDatabase = async (req, res) => {
  const { userId, databaseId } = req.body;
  if (!userId || !databaseId) return res.status(400).send("Missing params");
  await prisma.user.update({
    where: { id: Number(userId) },
    data: { notionDatabaseId: databaseId }
  });
  res.send("Saved database id");
};
