import { useState, useEffect } from "react";
import { marked } from "marked";

function App() {

  const [input, setInput] = useState("")
  function inp(event) {
    setInput(event.target.value);
    return (event.target.value);
  }

  const [users, setUsers] = useState([]);

  const fetchChats = () => {
    fetch("http://localhost/show.php")
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error(err));
  };
  useEffect(() => {
    fetchChats();
  }, []);

  const apiKey = "AIzaSyAvfo3YxwYdqt8q_PhuWQl0ecC3O_g-Xrs";


  const saveChatToDB = async (userMsg, aiMsg) => {
    try {
      await fetch("http://localhost/save_chat.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ user: userMsg, ai: aiMsg })
      });
      fetchChats();
    } catch (err) {
      console.error("DB save error", err);
    }
  };


  const askAI = async (prompt) => {
    if (!prompt.trim()) return;

    setInput("");

    try {
      const recentChats = users.slice(-10);

      const chatHistory = recentChats
        .map(u => `User: ${u.user_message}\nAI: ${u.ai_response}`)
        .join("\n");

      const fullPrompt = `${chatHistory}\nUser: ${prompt}\nAI:`;

      const model = "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`;

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: fullPrompt }] }],
        }),
      });

      if (!res.ok) throw new Error("AI request failed");

      const data = await res.json();
      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "No response from AI";

      console.log("AI Reply:", text);

      saveChatToDB(prompt, text);
    } catch (err) {
      console.error("Error while calling AI:", err);
    }
  };


  return (
    < >
      <h1 className="text-center text-warning bg-dark m-0">NEO AI</h1>
      <div
        className="d-flex justify-content-center align-items-center "
        style={{ backgroundColor: "#151515ff", minHeight: "539px" }}>
        <div
          className="card p-3"
          style={{
            width: "800px", height: "85vh", backgroundColor: "#0b0b0b85", overflowY: "auto",
            scrollbarWidth: "thin",
          }}>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="d-flex flex-column justify-content-between"
            style={{ height: "100%" }}>

            <div
              style={{
                flexGrow: 1,
                overflowY: "auto",
                paddingBottom: "10px",
              }}>


              {users.map(user => (
                <div key={user.id}>

                  <p
                    className="card-text text-light text-end border border-1 rounded p-2 mb-4 me-4"
                    style={{
                      backgroundColor: "#292828ff",
                      marginLeft: "auto",
                      maxWidth: "400px",
                      width: "fit-content",
                      wordWrap: "break-word",
                      marginBottom: "6px",
                    }}
                  >
                    {user.user_message}
                  </p>
                  <hr />

                  <p
                    className="card-text text-light border border-1 rounded p-3"
                    style={{
                      backgroundColor: "#0f0f0fff",
                      maxWidth: "500px",
                      width: "fit-content",
                      wordWrap: "break-word",
                      marginRight: "auto",
                      marginBottom: "12px",
                      textAlign: "left",
                    }}
                    dangerouslySetInnerHTML={{ __html: marked(user.ai_response || "") }}>
                  </p>

                  <hr />
                </div>
              ))}


            </div>


            <div
              className="d-flex justify-content-between align-items-center"
              style={{
                position: "sticky",
                bottom: 0,
                backgroundColor: "#0b0b0b85"
              }}>
              <input
                className="form-control py-2  text-light"
                type="text"
                value={input}
                style={{ width: "600px", boxShadow: "none", backgroundColor: "#0b0b0b2b" }}
                onChange={inp} />
              <button
                type="submit"
                className="btn btn-warning ms-2 py-0"
                style={{ height: "50px" }}
                onClick={() => askAI(input)}>
                <b>Send</b>
              </button>
            </div>
          </form>

        </div>
      </div>


    </>
  );

}

export default App;