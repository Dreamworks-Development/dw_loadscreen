fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'dw_loadscreen'
author 'Dreamworks Development'
description 'Loading screen with real load progress, events, tips, music player and scene, slideshow or video background'
version '1.0.0'
repository 'https://github.com/Dreamworks-Development/dw_loadscreen'

loadscreen 'html/index.html'
loadscreen_manual_shutdown 'yes'
loadscreen_cursor 'yes'

shared_script 'config.lua'
client_script 'client.lua'
server_script 'server.lua'

files {
    'html/index.html',
    'html/css/*.css',
    'html/js/*.js',
    'html/img/*.svg',
    'html/img/*.png',
    'html/img/*.jpg',
    'html/img/*.webp',
    'html/img/bg/*.jpg',
    'html/img/bg/*.png',
    'html/img/bg/*.webp',
    'html/fonts/*.woff2',
    'html/audio/*.ogg',
    'html/audio/*.mp3',
    'html/video/*.webm',
    'html/vendor/fontawesome/css/*.css',
    'html/vendor/fontawesome/webfonts/*.woff2',
}
