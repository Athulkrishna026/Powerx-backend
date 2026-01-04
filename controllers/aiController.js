const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

console.log("API KEY LOADED:", process.env.OPENAI_API_KEY ? "YES" : "NO");


exports.chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json("Message is required");
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an AI assistant for a Premium Tools Rental web application. Answer clearly and briefly."
        },
        {
          role: "user",
          content: message
        }
      ],
      temperature: 0.7
    });

    const reply = completion.choices[0].message.content;

    res.status(200).json({ reply });

  } catch (error) {
  console.error("FULL ERROR 👉", error);
  res.status(500).json(error.message);
}

};
