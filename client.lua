local closed = false

local function closeLoadscreen()
    if closed then return end
    closed = true

    SendLoadingScreenMessage(json.encode({ eventName = 'dw:shutdown', fade = Config.FadeOut }))
    Wait(Config.FadeOut)

    ShutdownLoadingScreen()
    ShutdownLoadingScreenNui()
end

if Config.ShutdownMode == 'session' then
    CreateThread(function()
        while not NetworkIsSessionStarted() do
            Wait(250)
        end
        closeLoadscreen()
    end)
elseif Config.ShutdownMode == 'spawn' then
    AddEventHandler('playerSpawned', function()
        CreateThread(closeLoadscreen)
    end)
end

exports('Close', function()
    CreateThread(closeLoadscreen)
end)
