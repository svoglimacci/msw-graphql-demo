import { useState } from "react";
import starSvg from "./assets/star.svg";
import warsSvg from "./assets/wars.svg";

const URL = "https://swapi-graphql.netlify.app/.netlify/functions/graphql";

function App() {
  const [character, setCharacter] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCharacter = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: `
query GetAllPeople {
  allPeople {
    people {
      name
    }
  }
}
  `,
        }),
      });
      let result = await response.json();
      if (result.errors) {
        setError(result.errors[0].message);
        setCharacter(null);
      } else {
        setCharacter(
          result.data.allPeople.people[
            Math.floor(Math.random() * result.data.allPeople.people.length)
          ]
        );
      }
    } catch (err) {
      setError(err.message);
      setCharacter(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="starwars-bg min-h-screen w-full">
      <div className=" mx-auto p-6 text-yellow-400 min-h-screen flex items-center ">
        <div className="w-full text-center space-y-6">
          <div className="flex justify-center mb-8"></div>
          <div className="pb-8 max-w-4xl mx-auto ">
            <img src={starSvg} alt="Star" className="star" />
            <h2 className="byline" style={{ fontSize: "3rem" }}>
              Character Fetcher
            </h2>
            <img src={warsSvg} alt="Wars" className="wars" />
          </div>

          <button
            onClick={fetchCharacter}
            disabled={loading}
            className="bg-black border-4 border-yellow-400 text-yellow-300 font-extrabold text-3xl py-6 px-16 rounded-xl hover:bg-yellow-400 hover:text-black focus:outline-none focus:ring-4 focus:ring-yellow-400 disabled:opacity-60 disabled:cursor-not-allowed shadow-xl"
            style={{
              letterSpacing: "4px",
            }}
          >
            {loading ? "Loading..." : "Click me!"}
          </button>

          {error && (
            <div className="text-red-400 p-8 rounded-lg">
              <p>Error: {error}</p>
            </div>
          )}

          {character && (
            <div className="p-8 rounded-xl">
              <h2 className="byline mb-4">{character.name}</h2>
              <a
                href={`https://starwars.fandom.com/wiki/${encodeURIComponent(
                  character.name.replace(/ /g, "_")
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-yellow-200 hover:text-yellow-400 transition-colors duration-200 text-2xl"
              >
                View on Star Wars Wiki
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
