Config = {}

-- Language of the built-in texts: 'en' or 'de'
Config.Locale = 'en'

Config.Server = {
    Name = 'Your Server',
    Slogan = 'Your story starts here.',
    -- Path inside html/, e.g. 'img/logo.png'. Empty = a monogram made from Name
    Logo = '',
    -- true = also show the logo large above the title
    HeroLogo = false,
}

-- 'crimson', 'ocean', 'emerald', 'violet', 'amber' or 'custom' (uses Config.CustomTheme)
Config.Theme = 'crimson'

Config.CustomTheme = {
    Accent = '#c1121f',
    AccentBright = '#e0313d',
    Highlight = '#ffcf4a',
    -- Rotates the colours of the city scene, in degrees (0 = red night sky)
    SceneHue = 0,
}

-- 'high' = all effects, 'low' = no blur, no light particles, fewer animations (for weak PCs)
Config.Performance = 'high'

-- Big headline. Text between ** is bold
Config.Title = '**Welcome** to Los Santos'

-- {name} is replaced with the player's FiveM name
Config.Greeting = 'Hey {name}, good to have you here.'
Config.GreetingFallback = 'Good to have you here.'

Config.Background = {
    -- 'scene'     = Los Santos at night: blurred skyline, palm trees, city lights (no files needed)
    -- 'slideshow' = images from html/img/bg/
    -- 'video'     = a looping, muted video from html/video/ (.webm only, FiveM cannot play .mp4)
    -- Falls back to 'scene' when no images are set or the video cannot be loaded
    Mode = 'scene',
    -- Darkens slideshow and video so the text stays readable (0 = off, 1 = black)
    Dim = 0.35,

    Slideshow = {
        Interval = 10000,
        Blur = false,
        Images = {
            -- 'img/bg/1.jpg',
        },
    },

    Video = {
        File = 'video/background.webm',
        Blur = false,
    },
}

-- Buttons in the top right. Icon = any Font Awesome 6 Free class (fontawesome.com/icons)
Config.Links = {
    { Label = 'Discord', Icon = 'fa-brands fa-discord', Url = 'https://discord.gg/your-invite' },
    { Label = 'Website', Icon = 'fa-solid fa-globe', Url = 'https://example.com' },
}

-- Date = YYYY-MM-DD, Badge = 'live', 'soon' or 'info', BadgeText overrides the badge label
Config.Events = {
    { Date = '2027-01-08', Time = '8:00 PM', Title = 'Grand Opening', Badge = 'soon' },
    { Date = '2027-01-15', Time = '7:00 PM', Title = 'Street Racing Night', Badge = 'info' },
}

Config.Tips = {
    'Read the rules on our Discord before you start your story.',
    'Give your character a background: where do they come from, what do they want?',
    'Stay in character, even when things get tense.',
    'Good roleplay needs everyone. Give others room for their story.',
    'Low FPS? Lower shadow quality and extended distance scaling in the graphics menu.',
    'Need help? Open a ticket on our Discord.',
}
Config.TipInterval = 8000

Config.Music = {
    -- Default volume (0.0 - 1.0) until a player sets their own. Volume, mute and pause are saved per player
    Volume = 0.25,
    Shuffle = true,
    -- Put .ogg or .mp3 files into html/audio/. No tracks = the player is hidden
    Tracks = {
        -- { File = 'audio/track1.ogg', Title = 'Track title', Artist = 'Artist' },
    },
}

-- Small "Made by Dreamworks Development" note at the bottom
Config.Credit = true

-- When the loading screen closes:
-- 'session' = as soon as the network session is running (works with most multicharacter scripts)
-- 'spawn'   = on the first playerSpawned event
-- 'manual'  = your framework calls exports.dw_loadscreen:Close() or ShutdownLoadingScreenNui() itself
Config.ShutdownMode = 'session'

-- Fade-out duration in ms
Config.FadeOut = 900
