export async function generateGuide(city) {
  const apiKey = process.env.REACT_APP_ANTHROPIC_KEY;

  let response;
  try {
    response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5',
      max_tokens: 6000,
      system: 'You are a nonpartisan voter guide. Your output must begin immediately with the first candidate\'s name and heading. Never write any introductory sentences, meta-commentary, or process narration. The very first character of your response must be the # or ## of the first candidate heading. No exceptions.',
      tools: [{ type: 'web_search_20250305', name: 'web_search' }],
      messages: [
        {
          role: 'user',
          content: `IMPORTANT: Output only the final voter guide. Do not write anything about your search process. Do not write phrases like "I'll search", "Let me search", "I found", "I was unable", "Based on my research", or "I apologize". Begin your response directly with the formatted candidate guide.

Search the web for candidates who are CURRENTLY RUNNING or will be on the ballot in the NEXT UPCOMING local election in ${city}. Focus only on future or active campaigns — do not include candidates from past elections who have already won or lost.

If the location has no municipal government or no upcoming elections, state this clearly in bold as the VERY FIRST LINE of your response before anything else. For example: "**There are no upcoming elections currently scheduled in ${city}.**" or "**${city} does not have its own municipal government.**" Then continue with any relevant context you found — past election results, key offices, and voting information.

RACES TO COVER: Focus only on the single most prominent upcoming race in the city — typically the mayoral race for cities that have one, or the most high-profile local race available. Do not include secondary races unless the city has no mayoral race.

CANDIDATE DEPTH: For races with more than 8 candidates, give full entries only to candidates with significant online presence and media coverage. Group the remaining candidates in a single "Additional Candidates" subsection at the bottom of that race, listing only their names. For each race you cover, include every candidate running in that specific race, even if some have limited information. Do not expand your search to additional races in order to find more candidates. Stay within the races you have already identified and list all candidates within those races only. For candidates with very limited information, write: "Limited information is publicly available about this candidate. Visit your city's official elections website for more details."

For each candidate receiving a full entry, do the following:

1. Search for that candidate by name to find articles, videos, or public records about them personally.
2. Write a concise background note (2-3 sentences) covering their profession, relevant political or civic experience, and how long they've lived in the community if findable.
3. List any notable endorsements (organizations, officials, unions). If none found, write "No endorsements found publicly."
4. Write a focused platform summary (2-3 sentences) on their key positions on local issues like housing, taxes, schools, public safety, or development. Be specific, not vague.
5. For news links, only include links specifically about that candidate by name. Prefer free sources: local blogs, candidate websites, town sites, YouTube. Avoid paywalled sources. If none exist, write "No individual coverage found — try searching [Candidate Name] + ${city} for updates."

Format each full candidate entry as:

## [Candidate Name] — [Office]

**Background:** [2-3 sentences]

**Endorsements:** [List, or "No endorsements found publicly"]

**Platform:** [2-3 sentences on key positions]

**Learn More:**
- [Article or video title](URL)

---

For races with 8+ candidates, append this at the bottom of that race section before the next race:

### Additional Candidates

The following candidates are also running but have limited publicly available information:

- [Name]
- [Name]

---

CRITICAL: The "How to Vote" section MUST appear at the end of every response without exception. If the response is getting long, shorten candidate entries to make room. Never end a response without the How to Vote section.

After all candidate entries, always end with a section formatted exactly like this:

---

## How to Vote

Include 4-5 brief, practical bullet points specific to the state where ${city} is located, covering:
- How to register to vote (deadline, online vs. in-person, link to the state's official voter registration page)
- How to find your polling place (link to the state's official polling place lookup)
- Early voting options (dates, locations, or a note if the state does not offer early voting)
- Mail-in / absentee ballot options (how to request one and the deadline)
- A reminder to do your own research and verify information with your local town clerk or election office`,
        },
      ],
    }),
    });
  } catch (networkErr) {
    console.error('Network error during fetch:', networkErr);
    throw networkErr;
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => response.text());
    console.error('API error status:', response.status);
    console.error('API error body:', JSON.stringify(errorBody, null, 2));
    throw new Error(`API error ${response.status}: ${JSON.stringify(errorBody)}`);
  }

  const data = await response.json();

  const textBlocks = data.content.filter((block) => block.type === 'text');
  if (!textBlocks.length) throw new Error('No text response from API');
  const raw = textBlocks.map((block) => block.text).join('');
  return removeNarration(raw);
}

function removeNarration(text) {
  return text
    .replace(/Let me (search|look|find|provide|check)[^.]*\./gi, '')
    .replace(/Let me verify[^.]*\./gi, '')
    .replace(/Let me confirm[^.]*\./gi, '')
    .replace(/I('ll| will| need to| want to| should)[^.]*\./gi, '')
    .replace(/Based on (my |the )?search[^.]*\./gi, '')
    .replace(/Based on what I've found:[^\n]*/gi, '')
    .replace(/I (found|noticed|can see|apologize|was unable)[^.]*\./gi, '')
    .replace(/I'm (searching|looking|unable|going)[^.]*\./gi, '')
    .replace(/The search results (show|also show)[^.]*\./gi, '')
    .replace(/[^.]*search results are confusing[^.]*\./gi, '')
    .replace(/The site doesn't have detailed[^.]*\./gi, '')
    .replace(/Since ([^,]+) is an unincorporated/gi, '$1 is an unincorporated')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
