/* Alles unter /raum geht an den Spielserver (Worker «5bardiveworld»), auch der Live-Chat */
export const onRequest = ({ request, env }) => env.SPIEL.fetch(request);
