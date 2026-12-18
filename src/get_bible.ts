import "dotenv/config";

const api_token: string = process.env.API_TOKEN;
const options = {
  method: "GET",
  headers: {
    "X-YVP-App-Key": api_token,
  },
};

export async function get_passage(translation: number, book: string, chapter: string, verse: string) {
  interface YouVersionPassage {
    id: string;
    content: string;
    reference: string;
  }

  function remove_quotations(YouVersionText: YouVersionPassage) {
    // console.log("Before: ", YouVersionText.content);
    // console.log(typeof YouVersionText.content);
    console.log(YouVersionText.content[0]);
    console.log(YouVersionText.content.at(-1));

    const quotes = ['"', "“", "”"];

    if (
      quotes.includes(YouVersionText.content[0]) &&
      YouVersionText.content.at(-1) !== undefined &&
      quotes.includes(YouVersionText.content.at(-1))
    ) {
      YouVersionText.content = YouVersionText.content.slice(1, -1);
    }
    console.log(YouVersionText.content);
  }

  const passage_path: string = `${book}.${chapter}.${verse}`.trim();
  // TEST: console.log(translation, typeof translation);
  // TEST: console.log(passage_path, typeof passage_path);

  try {
    const response = await fetch(
      `https://api.youversion.com/v1/bibles/${translation}/passages/${passage_path}`,
      options,
    );

    const data = await response.json();
    remove_quotations(data);
    return data;
  } catch (err) {
    console.error(err);
  }
}

export async function get_max_verses(translation: number, book: string, chapter: string) {
  try {
    const response = await fetch(
      `https://api.youversion.com/v1/bibles/${translation}/books/${book}/chapters/${chapter}/verses`,
      options,
    );

    const data = await response.json();
    // console.log(data);
    return data;
  } catch (err) {
    console.log(err);
  }
}
