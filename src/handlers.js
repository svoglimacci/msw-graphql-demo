import { http, HttpResponse } from "msw";

export const handlers = [
  http.post(
    "https://swapi-graphql.netlify.app/.netlify/functions/graphql",
    async ({ request }) => {
      const { query } = await request.json();

      if (query.includes("GetAllPeople") || query.includes("allPeople")) {
        return HttpResponse.json({
          data: {
            allPeople: {
              people: [
                { name: "Luke Skywalker", id: "1" },
                { name: "Darth Vader", id: "4" },
              ],
            },
          },
        });
      }

      return HttpResponse.json({
        data: null,
        errors: [{ message: "Query not mocked" }],
      });
    }
  ),
];
