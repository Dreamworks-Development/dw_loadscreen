-- Passes the config, the player name and the player count to the loading screen (window.nuiHandoverData.dw_loadscreen)
AddEventHandler('playerConnecting', function(name, _, deferrals)
    deferrals.handover({
        dw_loadscreen = {
            name = name,
            players = #GetPlayers(),
            maxPlayers = GetConvarInt('sv_maxclients', 48),
            config = Config,
        },
    })
end)
