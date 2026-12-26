# Fish Down Stream Multiplayer Security Spec

## Data Invariants
1. **No PII stored**: Only public game nicknames, hex cursor colors, scores, and WebRTC signaling payloads are written to Firestore. Emails, phone numbers, and addresses are never stored.
2. **Host ownership**: Only the authenticated, verified creator (`hostId == request.auth.uid`) can change lobby settings, launch/finish matches, or delete a lobby.
3. **4-Player Hard Cap**: `maxPlayers` is strictly `4` and `playerCount` is strictly bounded `1..4`. Guests can only join while `status == 'waiting'` and `playerCount < 4`.
4. **Scoped Signaling Mailbox**: WebRTC SDP offers, answers, and ICE candidates can only be read or deleted by their explicit `fromUid` or `toUid`, and created only by verified members of the same lobby targeting another existing member.
5. **Strict Server Timestamps**: `createdAt`, `joinedAt`, and `updatedAt` must always equal `request.time`.
6. **Public Directory Safety**: `allow list` on `/lobbies` strictly requires `resource.data.isPublic == true`.

## Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read of `/lobbies` or `/lobbies/ABCD/signals`.
2. Creating a lobby with `hostId` set to another user's UID.
3. Creating a lobby with `maxPlayers: 10` or `playerCount: 0`.
4. Creating a lobby with an extra shadow field `isVerified: true`.
5. Creating a lobby with a client-forged `createdAt` timestamp != `request.time`.
6. Non-host updating `matchMode`, `roundId`, or `status` on `/lobbies/ABCD`.
7. Guest joining a lobby when `status == 'playing'` or `playerCount == 4`.
8. Player creating a seat doc under another player's UID (`playerId != request.auth.uid`).
9. Player updating another player's `name` or `color`.
10. Sending a WebRTC signal with `fromUid` spoofed as another player.
11. Listing WebRTC signals where `toUid != request.auth.uid` (eavesdropping).
12. Poisoning a signal with a 1MB `sdp` string or invalid `roomId` (`../etc`).
