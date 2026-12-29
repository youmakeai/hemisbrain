# Hemisbrain

Hemisbrain is the YouMake dual-model router: two models cross-check each other, and one front door routes requests to the right YouMake tool (Poe bots, Perchance generators, youmake.ai, youmake.si, Sinfinite, The Dollz Realm, Retro AIrcade, and DroidShane music).

## v1 map

`hemisbrain-map-v1.json` is a deliberately thin tool map covering the core hubs and top Poe and Perchance categories only. Both a Cloudflare Worker endpoint and an MCP server will read this single file.

Each entry has:

- `id`: stable identifier
- `name`: display name
- `type`: one of hub, generator, bot, daw, game, music
- `url`: live URL (null if not yet confirmed, and listed in `missing_urls`)
- `when_to_use`: one short line describing when to route here
- `tags`: 3 to 5 keywords

Created by Shane Kanode (DroidShane), YouMake AI.
