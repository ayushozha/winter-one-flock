# One Flock

[Count birds](https://winterlabs.srv1165436.hstgr.cloud/one-flock/) · [Watch the short film](https://winterlabs.srv1165436.hstgr.cloud/one-flock/watch.html) · [Build Break](https://luma.com/convex-h7da)

A field lesson for classes, bird clubs and families. Three people can observe the same group of birds. If one counts three egrets and a second counts two, anywhere from three to five distinct egrets could explain those observations. The app lets the group test both interpretations in the same notebook.

## Try the exercise

1. Start on the pier with 14 birds. Switch to the path and add two egrets. The room minimum stays at 14 while your sighting count increases.
2. Add another egret. Your four now exceed the pier's three. The minimum rises to 15.
3. Select **Share room** and create a room. Open the link in a second browser, switch to the hide and add two mallards. Each browser should now show at least 16 birds.
4. Select **Compare counts** for the upper and lower bounds and a species to recount. Export CSV for a spreadsheet. Leave the room to keep an independent practice copy.

All three rounds are fictional. We assume simultaneous views, correct species labels and no double counting by one observer. Summing species maxima gives a lower bound on the number of distinct birds seen. Summing all station counts gives an upper bound. Neither estimates a population. A visibility map or time alignment could narrow this interval.

## Code and verification

The client uses plain browser modules. From the repository root, run `npm run build` and `python -m http.server 8080 --bind 127.0.0.1 --directory dist` then visit http://127.0.0.1:8080/one-flock/. The local default works without a backend. Run `node --test projects/one-flock/count.test.mjs` for the bounds and CSV tests. The full [service setup](../../services/one-flock/) includes concurrent writes, a Mastra workflow and a two-browser test.

Anyone with a room link can change its twelve counts for two hours. There are no names, text inputs, precise locations or user accounts. Expired rooms are inaccessible and are removed on subsequent room creation. The server caps the number of active rooms and request volume for the demo. A background tab catches up when it becomes visible. Reports are snapshots. During a service outage the browser can still compute a local comparison.

## Credits

OpenAI Codex designed and built the exercise, data service, tests and Motion Studio film for this event. OpenAI ImageGen drew the illustrative birds and wetland. OpenAI Sound narrated the film. Source Serif 4 and Inter are bundled under their respective SIL Open Font Licenses. Species labels use [Great Egret](https://www.allaboutbirds.org/guide/Great_Egret/overview), [Mallard](https://www.fws.gov/species/mallard-anas-platyrhynchos), [Black-necked Stilt](https://www.allaboutbirds.org/guide/Black-necked_Stilt/overview) and [Belted Kingfisher](https://natureworks.nhpbs.org/animals/belted-kingfisher/). Artwork is illustrative and should be used with a field guide for identification.
