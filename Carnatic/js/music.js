const LG_BREAKPOINT  = 992;
const LANG_PARAMS    = [ 'English', 'English' ];

const HISTORY_TITLE  = SITE_CONFIG.historyTitle;

const SEARCH_TOOLTIP = SITE_CONFIG.searchTooltip;
const MIC_TOOLTIP    = 'Only in Chrome';
const KBD_TOOLTIP    = 'Language Keyboard';

const FOLDER_BATCH_SIZE = 20;

const VIDEO_INFO_KEY_LIST = new Set([ 'title', 'author_name' ]);
const CC = [ 'I', 'R', 'D', 'V' ];
const OF = [ 'F', 'S', 'T' ];
const FF = { 'artist'   : [ 'song',   'S', [ 'T', 'R', 'C' ], [ 'type', 'raga',   'composer' ] ],
             'composer' : [ 'song',   'S', [ 'T', 'R', 'A' ], [ 'type', 'raga',   'artist'   ] ],
             'raga'     : [ 'song',   'S', [ 'T', 'A', 'C' ], [ 'type', 'artist', 'composer' ] ],
             'type'     : [ 'song',   'S', [ 'R', 'A', 'C' ], [ 'raga', 'artist', 'composer' ] ],
             'song'     : [ 'artist', 'A', [ 'T', 'R', 'C' ], [ 'type', 'raga',   'composer' ] ]
           };

const CATEGORY_DICT = { 'categories' : [ { 'C' : 'raga',     'I' : 'music-note-list',   'N' : 'Raga'     },
                                         { 'C' : 'artist',   'I' : 'person-fill',       'N' : 'Artist'   },
                                         { 'C' : 'composer', 'I' : 'person-lines-fill', 'N' : 'Composer' },
                                         { 'C' : 'type',     'I' : 'tag',               'N' : 'Type'     },
                                         { 'C' : 'song',     'I' : 'music-note-beamed', 'N' : 'Song'     },
                                         { 'C' : 'about',    'I' : 'info-circle',       'N' : 'About'    },
                                       ]
                      };

const START_NAV_CATEGORY       = 'raga';
const [ C_PLURAL, C_SINGLE ]   = [ 'songs', 'song' ];
const [ CC_PLURAL, CC_SINGLE ] = [ 'Songs', 'Song' ];

const LINK_ACTIVE_BUTTON = 2;

const KEY_NAME_LIST   = [ 'Melakartha', 'Thaat', 'God', 'Tala name', 'Tala angas' ];
const MENU_ICON_DICT = {};

const SEARCH_MAP_DICT = { 'c' : 's', 'p' : 'b' };
const IMAGE_MAP       = { 'm'  : 'maxresdefault.jpg',
                          'm2' : 'maxres2.jpg',
                          'h'  : 'hqdefault.jpg',
                          'h2' : 'hq2.jpg',
                          's2' : 'sd2.jpg',
                          's'  : 'sddefault.jpg',
                          'sw' : 'sddefault.webp',
                          'sl' : 'sddefault_live.jpg'
                        };

PLAYLIST_PENDING_MSG  = [ `${CC_SINGLE} added to Play List`, `Click Play List to Add/Delete ${CC_PLURAL}` ];
VIEW_IN_LANDSCAPE_MSG = [ 'Best Viewed in Landscape Mode', 'Use Landscape Mode' ];
VIDEO_NOT_PLAYING_MSG = [ 'Video is not playable', 'Click Play List to Delete Song' ];


function sleep(seconds){
    const waitUntil = new Date().getTime() + seconds*1000;
    while(new Date().getTime() < waitUntil) true;
}

function capitalize_word(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

function get_yt_image(image) {
    return `https://i.ytimg.com/vi/${image}.jpg`;
}

async function fetch_url(url) {
    let url_data = null;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.log('Fetch Error:', response.status);
        }
        url_data = await response.json();
    } catch(error) {
        console.log('Fetch Error:', error, url);
    }
    return url_data;
}

function get_bs_modal(id) {
    return bootstrap.Modal.getOrCreateInstance(document.getElementById(id));
}

function plain_get_html_text(id) {
    return document.getElementById(id).innerHTML;
}

function plain_set_html_text(id, text) {
    document.getElementById(id).innerHTML = text;
}

function plain_add_class(id, name) {
    const element = document.getElementById(id);
    element.classList.add(name);
}

function plain_remove_class(id, name) {
    const element = document.getElementById(id);
    element.classList.remove(name);
}

function plain_get_attr(id, key) {
    const element = document.getElementById(id);
    return element.getAttribute(key);
}

function plain_set_attr(id, key, value) {
    const element = document.getElementById(id);
    element.setAttribute(key, value);
}

function plain_get_background_color(id) {
    const element = document.getElementById(id);
    return element.style.backgroundColor;
}

function plain_set_background_color(id, value) {
    let element = document.getElementById(id);
    element.style.backgroundColor = value;
}

function plain_get_query_selector(phrase) {
    return document.querySelectorAll(phrase);
}

function call_modal_dialog(title) {
    plain_set_html_text('DIALOG_TITLE', title);
    get_bs_modal('DIALOG_BOX').show();
}

function show_modal_dialog(title, body) {
    plain_set_html_text('DIALOG_BODY', body);
    call_modal_dialog(title);
    setTimeout(function() { get_bs_modal('DIALOG_BOX').hide(); }, 3000);
}

function render_card_template(template_name, id, data) {
    const ul_template = plain_get_html_text(template_name);
    const template_html = (data !== undefined) ? Mustache.render(ul_template, data) : ul_template;
    plain_set_html_text(id, template_html);
}

function render_modal_dialog(title, template, data) {
    render_card_template(template, 'DIALOG_BODY', data);
    call_modal_dialog(title);
}

function onYouTubeIframeAPIReady() {
    window.yt_player = new YT.Player('FRAME_PLAYER', {
        events: {
          'onReady': onPlayerReady,
          'onStateChange': onPlayerStateChange,
          'onError': onPlayerError
        }
    });
}

function onPlayerReady(event) {
    document.getElementById('FRAME_PLAYER').style.borderColor = '#FF6D00';
}

last_player_status = 0;
function onPlayerStateChange(event) {
    const player_status = event.data;
    // playerStatus: -1 : unstarted, 0 - ended, 1 - playing, 2 - paused, 3 - buffering, 5 - video cued
    if (last_player_status === 3 && player_status === -1) {
        // show_modal_dialog(...VIDEO_NOT_PLAYING_MSG);
    }
    if (player_status === 0) play_next();
    // console.log(`Player Status ${player_status} last: ${last_player_status}`);
    last_player_status = player_status;
}

function onPlayerError(event) {
    // Error codes: 2 (invalid ID), 5 (HTML5 error), 100 (not found/private), 101 & 150 (embed disabled by owner)
    console.log('YouTube Player Error:', event.data, '- skipping to next song');
    play_next();
}

function youtube_player_init() {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
}

function get_play_list() {
    let new_play_list = sessionStorage['playlist'];
    new_play_list = (new_play_list === undefined) ? [] : JSON.parse(new_play_list);
    return new_play_list;
}

function play_first() {
    const play_list = get_play_list();
    if (play_list.length <= 0) return;
    const parts = play_list[0].split(':');
    const video_id = parts[0];
    const v_list = video_id.split('&');
    let time_option = { videoId: v_list[0] };
    if (v_list.length >= 2) {
        time_option['startSeconds'] = parseInt(v_list[1].replace('start=', ''));
    }
    if (v_list.length >= 3) {
        time_option['endSeconds'] = parseInt(v_list[2].replace('end=', ''));
    }
    window.yt_player.loadVideoById(time_option);
}

function play_next() {
    const play_list = get_play_list();
    play_list.shift();
    sessionStorage['playlist'] = JSON.stringify(play_list);
    play_first();
}

function on_storage_event(storageEvent) {
    const play_list = get_play_list();
    if (play_list.length === 0) return;
    if (play_list.length > 1) {
        show_modal_dialog(...PLAYLIST_PENDING_MSG)
        return;
    }
    play_first();
}

function get_lang_text(name, category, h_id) {
    const category_data = window.LANG_DATA?.[name]?.[category];
    if (category_data && category_data[h_id] !== undefined) {
        return category_data[h_id];
    }
    if (name === 'phonetic' && window.ID_DATA?.[category]?.[h_id]) {
        return window.ID_DATA[category][h_id][0];
    }
    return '';
}

function get_phonetic_text(category, h_id) {
    return get_lang_text('phonetic', category.toLowerCase(), h_id);
}

function get_map_text(category, name) {
    return get_lang_text('map', category, name);
}

function get_month_text(value) {
    if (typeof value !== 'string') return '';
    const m_list = value.split(' ');
    if (m_list.length < 2) return value;
    let d, m, y;
    if (m_list.length === 3) [ d, m, y ] = m_list;
    if (m_list.length === 2) [ m, y ] = m_list;
    const month = get_map_text('month', m);
    if (month === undefined) return value;
    return (d === undefined) ? `${month} ${y}` : `${d} ${month} ${y}`;
}

function load_menu_data(lang, nav_category) {
    try {
        transliterator_lang_init(lang);
    } catch (e) {
        setTimeout(() => load_menu_data(lang, nav_category), 150);
        return;
    }

    const item_list = CATEGORY_DICT['categories'];
    for (const obj of item_list) {
        const name = capitalize_word(obj['C']);
        obj['N'] = get_map_text('info', name);
    }
    const playlist = get_map_text('info', 'Playlist');
    const search = get_map_text('info', 'Search');
    const lang_map_dict = window.LANG_DATA['map']['language'];
    const lang_list = [];
    for (let l in lang_map_dict) {
        let d = (l === window.GOT_LANGUAGE) ? { 'N' : l, 'O' : 'selected' } : { 'N' : l };
        lang_list.push(d);
    }
    const menu_dict = { 'menus' : { 'LANGUAGE' : window.GOT_LANGUAGE, 'languages' : lang_list,
                                    'S' : search, 'APP' : 'Android App', 'APP_ID' : SITE_CONFIG.appId,
                                    'P' : playlist, 'B' : 'Brightness', 'BI' : 'brightness-high-fill',
                                    'STP' : SEARCH_TOOLTIP, 'MTP' : MIC_TOOLTIP, 'KTP' : KBD_TOOLTIP,
                                    'categories' : CATEGORY_DICT['categories'] }
                      };
    render_card_template('page-menu-template', 'MENU_DATA', menu_dict);
    init_search_listener();

    set_link_initial_active_state()

    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
    const tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
      return new bootstrap.Tooltip(tooltipTriggerEl)
    });
    speech_to_text_init();

    load_nav_data(nav_category);
}

function get_swara_subscript(swara_str) {
    return swara_str.replace(/([123])/g, '<sub>$1</sub>');
}

function get_swara_text(lang, note_list, value_list) {
    const swara_map = window.LANG_DATA['map']['swara map'];
    let swara_str = value_list[0];
    const s_list = swara_str.split(' ');
    const new_s_list = [];
    for (const s of s_list) {
        note_list.add(s);
        new_s_list.push(swara_map.get(s))
    }
    swara_str = get_swara_subscript(new_s_list.join(' '));
    const note_str = value_list[1];
    const note_template = plain_get_html_text('page-note-template');
    const note_html = Mustache.render(note_template, { 'note' : note_str });
    return swara_str + ' ' + note_html;
}

function info_transliteration(category, data_list) {
    const lang = window.RENDER_LANGUAGE;
    let item = data_list['title']
    const h_text = item['H'];
    if (category === 'about') {
        item['N'] = get_map_text('info', item['N']);
    } else {
        item['N'] = get_phonetic_text(category, item['T']);
    }
    let item_list = data_list['stats']
    if (item_list === undefined) item_list = [];
    for (const obj of item_list) {
        obj['N'] = get_map_text('info', obj['H']);
    }
    const note_list = new Set();
    item_list = data_list['info']
    if (item_list === undefined) item_list = [];
    for (const obj of item_list) {
        const name = obj['H'];
        obj['N'] = get_map_text('info', name);
        let value = obj['V'];
        if (name === 'Language') {
            obj['V'] = get_map_text('info', value);
        } else if (KEY_NAME_LIST.includes(name)) {
            obj['V'] = get_map_text(name.toLowerCase(), value);
        } else if (name === 'Arohana' || name === 'Avarohana') {
            obj['V'] = get_swara_text(lang, note_list, value)
        } else if (name === 'Born' || name === 'Died') {
            const v = get_month_text(value);
            if (v !== '') obj['V'] = v;
        } else if (lang !== 'English' && name === 'Gharana') {
            const item_list = obj['P'];
            if (value !== undefined) {
                let g_list = [];
                for (const gobj of value.split('<br/>')) {
                     g_list.push(get_map_text(name.toLowerCase(), gobj));
                }
                obj['V'] = g_list.join('</br>');
            }
        } else if (lang !== 'English') {
            value = obj['P'];
            const h_id = obj['I'];
            if (h_id !== undefined && h_id !== 0) {
                const translated  = get_phonetic_text(name.toLowerCase(), h_id);
                if (translated) obj['V'] = translated;
            }
        }
    }
    item = data_list['keyboard']
    if (item !== undefined) {
        const kbd_list = window.LANG_DATA['map']['piano'];
        for (const obj of kbd_list) {
            const swara_list = obj['V'];
            const t_swara_list = obj['T'];
            const new_swara_list = [];
            for (const [i, swara_str] of swara_list.entries()) {
                if (note_list.has(swara_str)) {
                    const new_swara_str = get_swara_subscript(t_swara_list[i]);
                    new_swara_list.push(new_swara_str);
                }
            }
            obj['N'] = '&nbsp;' + new_swara_list.join('<br>&nbsp;');
        }
        data_list['keyboard'] = { 'keys' : kbd_list };
    }
    item_list = data_list['lyricstext']
    if (item_list === undefined) item_list = [];
    const lyric_prefix = 'Sahitya';
    const prefix = get_map_text('info', lyric_prefix);
    for (const obj of item_list) {
        const lyric_lang = get_map_text('info', obj['L']);
        obj['L'] = prefix + ' - ' + lyric_lang;
    }
    const references = get_map_text('info', 'References');
    item_list = data_list['lyricsref']
    if (item_list === undefined) item_list = [];
    for (const obj of item_list) {
        obj['R'] = references;
    }
}

async function set_language(got_lang, name_lang) {
    window.GOT_LANGUAGE = got_lang;
    const lang_map_dict = window.LANG_DATA['map']['language'];
    const lang = lang_map_dict[got_lang];
    window.RENDER_LANGUAGE = lang;
    const history_data = window.history_data;
    // console.log(`SET LANG: ${lang} ${got_lang} ${history_data}`);
    const l_lang = lang.toLowerCase();
    await fetch_url_data('LANG DATA', `${l_lang}_map.json`);
    load_menu_data(lang, window.NAV_CATEGORY);
    if (history_data === undefined) {
        load_content_data(window.CONTENT_CATGEGORY, window.CONTENT_NAME);
    } else  {
        handle_history_context(history_data);
    }
}

function toggle_icon(id, old_class, new_class) {
    plain_remove_class(id, old_class);
    plain_add_class(id, new_class);
}

function toggle_brightness() {
    window.COLOR_SCHEME = (window.COLOR_SCHEME === 'dark') ? 'light' : 'dark';
    const elements = document.getElementsByTagName('html');
    elements[0].setAttribute('data-bs-theme', window.COLOR_SCHEME);
    if (window.COLOR_SCHEME === 'dark') toggle_icon('BRIGHTNESS', 'bi-moon-fill', 'bi-brightness-high-fill');
    else toggle_icon('BRIGHTNESS', 'bi-brightness-high-fill', 'bi-moon-fill');
}

function add_video(audio_file, script_mode) {
    const play_list = get_play_list();
    if (play_list.length <= 0) {
        if (audio_file !== '') play_list[0] = audio_file;
    } else {
        play_list[play_list.length] = audio_file;
    }
    sessionStorage['playlist'] = JSON.stringify(play_list);
    if (play_list.length === 1) {
        play_first();
    } else  if (!script_mode) {
        show_modal_dialog(...PLAYLIST_PENDING_MSG)
    }
}

function delete_video(video_id) {
    const play_list = get_play_list();
    if (play_list.length > 0) {
        video_id = parseInt(video_id);
        play_list.splice(video_id, 1);
        sessionStorage['playlist'] = JSON.stringify(play_list);
        if (video_id === 0) play_first();
    }
}

function delete_row(row) {
    const row_id = row.parentNode.parentNode.rowIndex;
    handle_playlist_command('delete', row_id - 1);
    document.getElementById('PLAYLIST_TABLE').deleteRow(row_id);
}

function create_jukebox(value) {
    setTimeout(function() { create_jukebox_modal(value); }, 0);
}

function get_random_item(i_list) {
    const i = Math.floor((Math.random() * i_list.length));
    return i_list[i];
}

async function create_jukebox_modal(value) {
    const lang = window.RENDER_LANGUAGE.toLowerCase();
    const option = value.toLowerCase();
    const JUKEBOX_LENGTH = 10;

    sessionStorage['playlist_filter'] = value;
    render_modal_dialog('Building Jukebox...', 'page-info-spinner', { info: { T: 'Fetching songs...' } });

    const isCategoryFilter = FF[option] !== undefined;
    let category = (isCategoryFilter && option !== 'song') ? option : 'song';
    let targetNames = [];

    if (category !== 'song' && window.CONTENT_CATGEGORY === category && window.CONTENT_NAME) {
        // Use the currently open Raga, Artist, Composer, or Type page
        targetNames = [window.CONTENT_NAME];
    } else if (option === 'popularity') {
        // Pull from top 30 artists ranked by P in search_index.json (M. S. Subbulakshmi, Balamuralikrishna, MLV, etc.)
        category = 'artist';
        const searchData = await fetch_url('search_index.json');
        const artistEntries = searchData?.['Search']?.['artist'] || [];

        const topArtists = [...artistEntries]
            .sort((a, b) => Number(b.P) - Number(a.P))
            .slice(0, 30)
            .sort(() => Math.random() - 0.5)
            .slice(0, 15);

        for (const item of topArtists) {
            const entry = Reflect.get(window.ID_DATA['artist'], Number(item.H));
            const name = Array.isArray(entry) ? entry.at(0) : entry;
            if (name && !targetNames.includes(name)) targetNames.push(name);
        }
    } else {
        // For 'song', 'views', or unselected category filters, sample 25 random items
        const indexData = await fetch_url(`${category}.json`);
        if (!indexData) return;
        const letterDict = indexData['letters'][lang];
        const letters = Object.keys(letterDict);

        for (let i = 0; i < 30 && targetNames.length < 25; i++) {
            const letter = get_random_item(letters);
            const ids = letterDict[letter].split(',');
            const randomId = Number(get_random_item(ids));
            const entry = Reflect.get(window.ID_DATA[category], randomId);
            const name = Array.isArray(entry) ? entry.at(0) : entry;
            if (name && !targetNames.includes(name)) targetNames.push(name);
        }
    }

    const responses = await Promise.all(targetNames.map(name => fetch_url(`${category}/${name}.json`)));
    const seenVideoIds = new Set();
    const seenSongs = new Set();
    const seenRagas = new Set();
    const seenArtists = new Set();
    const playList = [];

    for (let pass = 1; pass <= 2; pass++) {
        for (const data of responses) {
            if (!data || !data[C_PLURAL]) continue;

            // Sort by highest views for 'views' and 'popularity'; shuffle for all other filters
            const candidates = [...data[C_PLURAL]].sort((a, b) => {
                if (option === 'views' || option === 'popularity') {
                    return Number(b['V']) - Number(a['V']);
                }
                return Math.random() - 0.5;
            });

            for (const video of candidates) {
                if (video['V'] === '0') continue;
                if (video['S'] <= 0 || video['R'] <= 0 || video['A'] <= 0) continue;

                const fullId = video['I'];
                if (seenVideoIds.has(fullId)) continue;

                // Ensure diversified songs, ragas, and artists across the playlist
                if (seenSongs.has(video['S'])) continue;
                if (pass === 1) {
                    if (category !== 'raga' && seenRagas.has(video['R'])) continue;
                    if (category !== 'artist' && seenArtists.has(video['A'])) continue;
                }

                seenVideoIds.add(fullId);
                seenSongs.add(video['S']);
                seenRagas.add(video['R']);
                seenArtists.add(video['A']);

                playList.push(`${video['I']}:${video['S']}:${video['R']}`);

                // Take 1 track per file when sampling across multiple files
                if (targetNames.length > 1) break;
                if (playList.length >= JUKEBOX_LENGTH) break;
            }
            if (playList.length >= JUKEBOX_LENGTH) break;
        }
        if (playList.length >= JUKEBOX_LENGTH) break;
    }

    sessionStorage['playlist'] = JSON.stringify(playList);
    play_first();
    show_playlist();
}

function show_playlist() {
    const play_list = get_play_list();
    const info_list = [];
    for (const [i, video] of play_list.entries()) {
        const parts = video.split(':');
        const rawId = parts.at(0);
        const cleanId = rawId.split('&').at(0);
        const hasTimestamp = rawId.includes('&start=');
        const displayId = hasTimestamp ? `${cleanId} ⏱` : cleanId;
        info_dict = {
            'N' : i + 1,
            'I' : displayId,
            'S' : parseInt(parts.at(1)),
            'R' : parseInt(parts.at(2))
        };
        get_folder_value('song', info_dict, 'S', 'S');
        get_folder_value('raga', info_dict, 'R', 'R');
        info_list.push(info_dict);
    }
    const lang = window.RENDER_LANGUAGE;
    let header_dict = { 'N' : 'No.', 'I' : 'ID', 'SN' : 'Song', 'RN' : 'Raga' };
    let title = 'Playlist';
    if (lang !== 'English') {
        title = get_map_text('info', title);
        header_dict = { 'N' : 'No.', 'I' : 'ID', 'SN' : get_map_text('info', 'Song'), 'RN' : get_map_text('info', 'Raga') };
    }
    title = '';
    const title_template = plain_get_html_text('modal-playlist-title-template');
    const JUKEBOX_LIST = [ { 'N' : 'Popularity' }, { 'N' : 'Views' }, { 'N' : 'Artist' }, { 'N' : 'Composer' },
                           { 'N' : 'Raga' }, { 'N' : 'Song' }, { 'N' : 'Type' }
                         ];
    const activeFilter = sessionStorage['playlist_filter'] || '';
    const filterLabel = activeFilter ? `Playlist Filter: ${activeFilter}` : 'Playlist Filter';
    const template_html = Mustache.render(title_template, { 'jukebox' : JUKEBOX_LIST, 'filterLabel' : filterLabel });

    title = '<div class="d-flex align-items-center gap-2">' + template_html + '</div>';
    const header_list = [ header_dict ];
    const list_data = { 'playlist' : { 'header' : header_list, 'videos' : info_list } };
    render_modal_dialog(title, 'modal-playlist-template', list_data)
}

function handle_playlist_command(cmd, arg) {
    if (cmd === 'play') {
        add_video(arg, false);
    } else if (cmd === 'delete') {
        delete_video(arg);
    } else if (cmd === 'show') {
        show_playlist();
    }
    return true;
}

function get_concert_info(video_id, title, real_title) {
    if (!(video_id in window.CONCERT_DATA)) {
        // console.log(`Not Concert ${video_id}, ${title}, ${real_title}`);
        if (real_title === '') return [];
        return [ { SN: real_title, RN : '', CN: '' } ];
    }
    // console.log(`Concert ${video_id}, ${title}, ${real_title}`);
    const video_list = window.CONCERT_DATA[video_id];
    const new_video_list = [];
    let i = 1;
    for (const info_dict of video_list) {
        get_folder_value('song', info_dict, 'S', 'S');
        const song = info_dict['SN'];
        if (title === '' || title === song) {
            info_dict['SN'] = song.split(' - ')[0];
            get_folder_value('raga', info_dict, 'R', 'R');
            if (info_dict['RN'] === '?') info_dict['RN'] = '';
            get_folder_value('composer', info_dict, 'C', 'C');
            if (info_dict['CN'] === '?') info_dict['CN'] = '';
            info_dict['IN'] = i;
            if (info_dict['D'] === '0:00') info_dict['D'] = '';
            new_video_list.push(info_dict);
        }
        i++;
    }
    return new_video_list;
}

function show_concert_info(title, video_id) {
    if (video_id === undefined) return;
    const new_video_id = video_id.split('&')[0];
    const new_title = (video_id === new_video_id) ? '' : title;
    const new_video_list = get_concert_info(new_video_id, new_title, title);
    render_modal_dialog(title, 'modal-concert-template', { 'concert' : new_video_list });
}

function check_need_poster(category) {
     return category === 'artist' || category === 'composer';
}

function render_nav_template(category, data) {
    const lang = window.RENDER_LANGUAGE;
    const id_data = window.ID_DATA[category];
    const poster_data = window.ABOUT_DATA[category];
    const need_poster = check_need_poster(category);
    const icon = MENU_ICON_DICT[category];
    const letter_dict = data['letters'][lang.toLowerCase()];
    // console.log(lang, category, letter_dict);
    const new_alphabet_list = [];
    let letterIdx = 0;
    for (let letter in letter_dict) {
        const new_letter_dict = { LID: letterIdx++, LL: letter, LU: letter.toUpperCase(), T: category, I: icon };
        const id_list = letter_dict[letter].split(',');
        const item_list = [];
        for (const h_id of id_list) {
            if (!id_data || !id_data[h_id]) continue;
            let [h_text, f_text] = id_data[h_id];
            const n_text = get_phonetic_text(category, h_id);
            const item = { H: h_text, N: n_text };
            if (need_poster) {
                const image_name = poster_data[h_id]
                if (image_name !== undefined) {
                    item['J'] = `Images/${image_name}.jpg`;
                }
            }
            item_list.push(item);
        }
        new_letter_dict['items'] = item_list;
        new_alphabet_list.push(new_letter_dict);
    }
    const new_data = { alphabet: new_alphabet_list };
    const ul_template = plain_get_html_text('nav-data-template')
    const template_html = Mustache.render(ul_template, new_data);
    plain_set_html_text('MENU', template_html);
    if (window.NAV_SCROLL_SPY !== null && window.NAV_SCROLL_SPY !== undefined) {
        window.NAV_SCROLL_SPY.refresh();
    } else {
        const scroll_element = document.getElementById('ALPHABET_DATA');
        window.NAV_SCROLL_SPY = new bootstrap.ScrollSpy(scroll_element, { target: '#ALPHABET_LIST' });
        const scrollspy = document.querySelector('[data-bs-spy="scroll"]')
        scrollspy.addEventListener('activate.bs.scrollspy', (e) => {
            const a_list = plain_get_query_selector('a');
        })
    }
}

function load_about_data(category, video_data) {
    info_transliteration(category, video_data);
    render_card_template('page-title-template', 'PAGE_TITLE', video_data);
    render_card_template('page-about-template', 'PAGE_INFO', video_data);
    render_data_template('', '', video_data);
}

function load_nav_fetch_data(category, url_data) {
    if (category === 'about') {
        load_about_data(category, url_data);
    } else {
        render_nav_template(category, url_data);
    }
    add_history('nav', { 'category' : category });
}

function set_link_initial_active_state() {
    const a_list = plain_get_query_selector('#MENU_DATA li a');
    const a_node = a_list[LINK_ACTIVE_BUTTON].parentNode;
    window.ACTIVE_MENU = a_node;
    a_node.classList.add('active');
}

function clear_link_active_state(prev_element) {
    if (prev_element !== null) prev_element.classList.remove('active');
    return null;
}

function set_link_active_state(element, prev_element) {
    clear_link_active_state(prev_element);
    element = element.parentNode;
    element.classList.add('active');
    return element;
}

function get_folder_value(category, info, prefix, v) {
    const lang = window.RENDER_LANGUAGE;
    const id_data = window.ID_DATA[category];
    const h_name = prefix + 'D';
    const h_id = info[v];
    if (h_id === undefined || h_id === 0 || id_data === undefined || id_data[h_id] === undefined) {
        //console.log(`FOLDER: ${category} ${v}, ${info[v]} ${h_name}`);
        return;
    }
    const [ h_text, f_text ] = id_data[h_id];
    const n_text = get_phonetic_text(category, h_id);
    const f_name = prefix + 'N';
    info[h_name] = h_text;
    info[f_name] = n_text;
}

function get_match_count(f_category, f_value, context_list, c_len) {
    let found = 0;
    for (let c = 1; c < c_len; c++) {
        if (context_list[c][0] === f_category && context_list[c][2] === f_value) found += 1;
    }
    return found;
}

function translate_folder_id_to_data(category, id, data) {
    const lang = window.RENDER_LANGUAGE.toLowerCase();
    const [ f_category, f_type, sd, st ] = FF[category];
    const video_list = data[C_PLURAL];
    const folder_list = data['folders'];
    const folder_ids = data['languages'][lang];
    const fold_id_list = folder_ids.split(',');
    const new_folder_list = [];
    for (const f_id of fold_id_list) {
        const folder = folder_list[+f_id];
        const [ v_category, v_id, video_ids ] = folder;
        const video_id_list = video_ids.split(',');
        const new_folder = { HT: f_category, HI: MENU_ICON_DICT[f_category], HC: video_id_list.length };
        new_folder[f_type] = v_id;
        get_folder_value(f_category, new_folder, 'H', f_type);
        if (f_category === 'song') new_folder['HNC'] = new_folder['HN'];
        else new_folder['HNC'] = get_phonetic_text(category, data['title']['T']);
        const new_video_list = [];
        for (const video_id of video_id_list) {
            const video = video_list[+video_id];
            for (let m = 0; m < OF.length; m++) {
                if (video[sd[m]] === 0) continue;
                const c = OF[m] + 'T';
                video[c] = st[m];
                video[OF[m] + 'I'] = MENU_ICON_DICT[st[m]];
                get_folder_value(st[m], video, OF[m], sd[m]);
            }
            video['PS'] = video['S'];
            video['PR'] = video['R'];
            const imageId = video['I'].split('&')[0];
            const path = IMAGE_MAP[video['J']] ?? 'maxdefault.jpg';
            video['Y'] = `${imageId}/${path}`;

            const isUnindexedConcert = (video['V'] === '0');
            video['VZ'] = !isUnindexedConcert;
            video['IS_CONCERT_ITEM'] = isUnindexedConcert;

            if (video['I'] in window.CONCERT_DATA) {
                video['KC'] = video['I'];
                video['KI'] = 'layers';
                video['KT'] = 'Indexed Concert (Click for tracklist)';
            } else if (isUnindexedConcert) {
                video['KI'] = 'file-earmark-x';
                video['KT'] = 'Part of a full concert recording — plays from 0:00';
            } else if (video['I'] !== imageId) {
                video['KI'] = 'file-earmark-text';
                video['KT'] = 'Timestamped clip inside a longer video';
            } else {
                video['KI'] = 'file-earmark-play';
                video['KT'] = 'Standalone recording';
            }
            if (!video['VZ']) video['D'] = '';
            new_video_list.push(video);
        }
        if (new_video_list.length > 0) {
            const sharedParts = [];
            for (const prefix of OF) { // ['F', 'S', 'T']
                const firstId = new_video_list[0][prefix + 'D'];
                const firstName = new_video_list[0][prefix + 'N'];
                const firstType = new_video_list[0][prefix + 'T'];
                if (!firstId || !firstName) continue;
                const allSame = new_video_list.every(v => v[prefix + 'D'] === firstId);
                if (allSame) {
                    sharedParts.push({ T: firstType, D: firstId, N: firstName, I: MENU_ICON_DICT[firstType] });
                    // Clear from individual rows so it doesn't repeat
                    for (const v of new_video_list) {
                        v[prefix + 'D'] = '';
                    }
                }
            }
            new_folder['SHARED_META'] = sharedParts;
        }
        new_folder[C_PLURAL] = new_video_list;
        new_folder_list.push(new_folder)
    }
    const new_data = { title: data['title'], videos: [{ folder: new_folder_list }] };
    return new_data;
}

function render_folder_slice(startIdx, endIdx) {
    const state = window.VIDEO_RENDER_STATE;
    if (!state) return '';
    const slice = state.folders.slice(startIdx, endIdx);
    const batchData = {
        VideoName: state.VideoName,
        ViewName: state.ViewName,
        videos: [{ folder: slice }]
    };
    const template = plain_get_html_text('page-videos-template');
    return Mustache.render(template, batchData);
}

function update_folder_nav_buttons() {
    const state = window.VIDEO_RENDER_STATE;
    if (!state) return;

    const prevBtn = document.getElementById('LOAD_PREV_FOLDERS');
    if (prevBtn) {
        prevBtn.style.display = (state.start > 0) ? 'block' : 'none';
    }

    const nextBtn = document.getElementById('LOAD_MORE_FOLDERS');
    if (nextBtn) {
        nextBtn.style.display = (state.end < state.folders.length) ? 'block' : 'none';
    }
}

function prepend_folder_batch() {
    const state = window.VIDEO_RENDER_STATE;
    if (!state || state.start <= 0) return;

    const newStart = Math.max(0, state.start - FOLDER_BATCH_SIZE);
    const html = render_folder_slice(newStart, state.start);
    state.start = newStart;

    const container = document.getElementById('PAGE_VIDEOS_LIST');
    if (container) {
        // Preserve scroll position so content doesn't jump downward when prepending above
        const prevScrollHeight = document.documentElement.scrollHeight;
        const prevScrollTop = window.scrollY;

        container.insertAdjacentHTML('afterbegin', html);

        const heightDiff = document.documentElement.scrollHeight - prevScrollHeight;
        window.scrollTo(0, prevScrollTop + heightDiff);
    }
    update_folder_nav_buttons();
}

function append_folder_batch() {
    const state = window.VIDEO_RENDER_STATE;
    if (!state || state.end >= state.folders.length) return;

    const newEnd = Math.min(state.folders.length, state.end + FOLDER_BATCH_SIZE);
    const html = render_folder_slice(state.end, newEnd);
    state.end = newEnd;

    const container = document.getElementById('PAGE_VIDEOS_LIST');
    if (container) {
        container.insertAdjacentHTML('beforeend', html);
    }
    update_folder_nav_buttons();
}

function jump_to_folder(targetIndex) {
    const state = window.VIDEO_RENDER_STATE;
    if (!state) return;

    const container = document.getElementById('PAGE_VIDEOS_LIST');
    if (!container) return;

    const scrollToTarget = (behavior) => {
        const targetEl = document.getElementById(`FOLDER_${targetIndex}`);
        if (targetEl) {
            targetEl.scrollIntoView({ behavior, block: 'start' });
        }
    };

    // If targetIndex is already rendered in the current DOM window, just scroll to it
    if (targetIndex >= state.start && targetIndex < state.end) {
        scrollToTarget('smooth');
        return;
    }

    // Lock the scroll listener so prepend_folder_batch() doesn't hijack the position
    window.IS_JUMPING_FOLDER = true;

    const windowStart = Math.max(0, targetIndex - 5);
    const windowEnd = Math.min(state.folders.length, targetIndex + FOLDER_BATCH_SIZE);

    state.start = windowStart;
    state.end = windowEnd;

    container.innerHTML = render_folder_slice(windowStart, windowEnd);
    update_folder_nav_buttons();

    requestAnimationFrame(() => {
        scrollToTarget('auto');
        setTimeout(() => {
            scrollToTarget('auto');
            window.IS_JUMPING_FOLDER = false;
        }, 200);
    });
}

function filter_folder_index(query) {
    const q = query.trim().toLowerCase();
    const normQ = normalize_search_text(q);

    // Auto-expand the index drawer if the user types while it is collapsed
    const wrapEl = document.getElementById('FOLDER_INDEX_WRAP');
    if (wrapEl && q !== '' && !wrapEl.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(wrapEl).show();
    }

    const links = document.querySelectorAll('#FOLDER_INDEX_LIST a');
    for (const link of links) {
        const text = link.getAttribute('data-name') || '';
        const isMatch = text.includes(q) || (normQ !== '' && text.includes(normQ));
        link.style.display = isMatch ? 'inline-block' : 'none';
    }
}

function render_data_template(category, id, data, context_list) {
    if (category === '') {
        window.VIDEO_RENDER_STATE = null;
        plain_set_html_text('PAGE_VIDEOS', '');
        plain_set_html_text('PAGE_LYRICS', '');
        plain_set_html_text('PAGE_REFS', '');
        return;
    }

    const new_data = translate_folder_id_to_data(category, id, data);
    const videoName = get_map_text('info', 'Videos');
    const viewName = get_map_text('info', 'Views');
    const indexLabel = get_map_text('info', 'Quick Index');
    const filterPlaceholder = get_map_text('info', 'Filter list') + '...';
    const loadPrevLabel = get_map_text('info', 'Load Previous');
    const loadMoreLabel = get_map_text('info', 'Load More');

    if (context_list !== undefined) {
        const c_len = context_list.length;
        for (const video of new_data['videos']) {
            const new_folder_list = [];
            for (const folder of video['folder']) {
                const f_category = folder['HT'];
                const f_value = folder['HN'];
                const s_found = get_match_count(f_category, f_value, context_list, c_len);
                const video_list = folder[C_PLURAL];
                const new_video_list = [];
                for (const v of video_list) {
                    let found = s_found;
                    for (let m = 0; m < OF.length; m++) {
                        let f_cat = v[OF[m] + 'T'];
                        let f_val = v[OF[m] + 'N'];
                        found += get_match_count(f_cat, f_val, context_list, c_len);
                    }
                    if (found >= (c_len - 1)) new_video_list.push(v);
                }
                folder[C_PLURAL] = new_video_list;
                if (new_video_list.length > 0) new_folder_list.push(folder);
            }
            video['folder'] = new_folder_list;
        }
    }

    const allFolders = new_data['videos'][0]['folder'] || [];
    allFolders.forEach((f, idx) => {
        f['IDX'] = idx;
        const localized = (f['HN'] || '').toLowerCase();
        const english = (f['HD'] || '').toLowerCase();
        f['CLEAN_NAME'] = `${localized} ${english}`;
    });

    window.VIDEO_RENDER_STATE = {
        folders: allFolders,
        start: 0,
        end: 0,
        VideoName: videoName,
        ViewName: viewName
    };

    const containerData = {
        VideoName: videoName,
        hasIndex: allFolders.length > 1,
        isExpanded: allFolders.length <= 20,
        FolderCount: allFolders.length,
        IndexLabel: get_map_text('info', 'Quick Index'),
        FilterPlaceholder: get_map_text('info', 'Filter list'),
        LoadPrevLabel: get_map_text('info', 'Load Previous'),
        LoadMoreLabel: get_map_text('info', 'Load More'),
        folders: allFolders
    };

    render_card_template('page-videos-container-template', id, containerData);
    append_folder_batch();
}

function empty_content_data(category, name) {
    const lang = window.RENDER_LANGUAGE;
    plain_set_html_text('PAGE_TITLE', '');
    render_card_template('page-info-spinner', 'PAGE_INFO', { 'info' : { 'T' : get_map_text('info', 'Fetch') } });
    const empty_data = {};
    render_data_template('', '', empty_data);
    window.scrollTo(0, 0);
}

function render_content_data(category, name, video_data, context_list) {
    info_transliteration(category, video_data);
    render_card_template('page-title-template', 'PAGE_TITLE', video_data);
    setTimeout(function() {
        render_card_template('page-info-template', 'PAGE_INFO', video_data);
        render_data_template(category, 'PAGE_VIDEOS', video_data, context_list);
        render_card_template('page-lyrics-text-template', 'PAGE_LYRICS', video_data);
        render_card_template('page-lyrics-ref-template', 'PAGE_REFS', video_data);
        window.scrollTo(0, 0);
    }, 0);
}

function load_context_search_data(context_list) {
    const [ category, name ] = context_list[0].split(':');
    const new_context_list = [];
    for (const context of context_list) {
        new_context_list.push(context.split(':'));
    }
    load_content_data(category, name, undefined, new_context_list);
}

function normalize_search_text(search_text) {
    search_text = search_text.toLowerCase();
    search_text = search_text.replace(/(e)\1+/g, 'i');
    search_text = search_text.replace(/(o)\1+/g, 'u');
    search_text = search_text.replace(/(.)\1+/g, '$1');
    search_text = search_text.replace(/([bcdfgjklpst])h/g, '$1')
    search_text = search_text.replace(/([sd])v/g, '$1w')
    search_text = search_text.replace(/([ao])u/g, 'ow')
    return search_text;
}

function search_load_fetch_data(search_index_obj) {
    const search_engine = window.indic_search_engine;
    let data_id = 0;
    const search_obj = search_index_obj['Search'];
    for (let category in search_obj) {
        const data_list = search_obj[category];
        data_list.forEach(function (data_item, data_index) {
            const h_id = data_item.H;
            const aka_list = data_item.A.split(',');
            const data_doc = { 'id' : data_id, 'href' : h_id, 'title' : h_id, 'aka' : aka_list, 'category' : category, 'pop' : data_item.P };
            search_engine.add(data_doc);
            data_id += 1;
        });
    }
}

function search_init() {
    window.indic_search_engine = new MiniSearch({
        fields: ['aka'], // fields to index for full-text search
        storeFields: ['title', 'href', 'category', 'pop'] // fields to return with search results
    });
    window.search_initialized = false;
    fetch_url_data('SEARCH DATA', 'search_index.json');
    window.search_initialized = true;
}

function get_search_results(search_word, search_options, item_list, id_list, base_pop) {
    const word_list = search_word.split(' ');
    const new_word_list = [];
    for (let word of word_list) {
        if (word !== '') {
            word = normalize_search_text(word);
            new_word_list.push(word.slice(0,8));
        }
        search_word = new_word_list.join(' ');
    }
    const lang = window.RENDER_LANGUAGE;
    const results = window.indic_search_engine.search(search_word, search_options);
    if (results.length <= 0) return;
    const max_score = results[0].score;
    for (const result_item of results) {
        if (id_list.has(result_item.id)) continue;
        let pop = result_item.pop;
        if (search_word.length > 2) {
            pop = ((400 * result_item.score) / max_score) + (0.6 * pop);
        }
        pop = base_pop + pop;
        const category = result_item.category
        const id_data = window.ID_DATA[category];
        const c_name = capitalize_word(category);
        const n_category = (lang === 'English') ? category.toUpperCase() : get_map_text('info', c_name);
        const href = id_data[result_item.href][0];
        const title = get_phonetic_text(category, result_item.href);
        const item = { 'T' : category, 'C' : n_category, 'I' : MENU_ICON_DICT[category],
                       'H' : href, 'N' : title, 'P' : pop
                     };
        const need_poster = check_need_poster(category);
        if (need_poster) {
            const poster_data = window.ABOUT_DATA[category];
            const image_name = poster_data[result_item.href]
            if (image_name !== undefined) {
                item['J'] = `Images/${image_name}.jpg`;
            }
        }
        item_list.push(item);
        id_list.add(result_item.id);
    }
}

function get_tamil_phonetic_word(word) {
    const w_list = [];
    const new_word = word.toLowerCase();
    for (const c of new_word) {
        w_list.push((c in SEARCH_MAP_DICT) ? SEARCH_MAP_DICT[c] : c);
    }
    return w_list.join('');
}

function load_search_part(search_word, non_english) {
    const s_search_word = search_word.replace(/\s/g, '');
    const item_list = [];
    const id_list = new Set();
    let search_options = { prefix: true, combineWith: 'AND', fuzzy: term => term.length > 3 ? 0.1 : null };
    get_search_results(search_word, search_options, item_list, id_list, 4000);
    if (search_word !== s_search_word) {
        get_search_results(s_search_word, search_options, item_list, id_list, 1000);
    }
    let n_search_word = '';
    if (non_english) {
        n_search_word = get_tamil_phonetic_word(search_word);
        get_search_results(n_search_word, search_options, item_list, id_list, 5000);
    }
    if (search_word.length > 2) {
        let search_options = { prefix: true, combineWith: 'AND', fuzzy: term => term.length > 3 ? 0.3 : null };
        get_search_results(search_word, search_options, item_list, id_list, 0);
        if (non_english && n_search_word) {
            get_search_results(n_search_word, search_options, item_list, id_list, 0);
        }
        if (search_word !== s_search_word) {
            get_search_results(s_search_word, search_options, item_list, id_list, 0);
        }
    }
    item_list.sort(function (a, b) { return b.P - a.P; });
    const new_item_list = item_list.slice(0, 25);
    return new_item_list;
}

function handle_search_word(search_word) {
    const lang = window.RENDER_LANGUAGE;
    const c = search_word.charCodeAt(0);
    if (c > 127) search_word = transliterate_lang_to_hk(search_word);
    const non_english = (0x0B80 <= c && c <= 0x0BFF) ? true : false;
    const context_list = search_word.split(':');
    const context_dict = {};
    let new_item_list = [];
    for (const word of context_list) {
        new_item_list = load_search_part(word, non_english);
        context_dict[word] = new_item_list;
    }
    const result_title = get_map_text('info', 'Search Results');
    const item_data = { 'title' : { 'N': result_title, 'I': 'search' }, 'items' : new_item_list };
    render_card_template('page-title-template', 'PAGE_TITLE', item_data);
    if (context_list.length <= 1) {
        render_card_template('page-search-template', 'PAGE_INFO', item_data);
    } else {
        const row_list = [];
        for (const [i, w] of context_list.entries()) {
            row_list.push({ 'I' : i, 'col' : context_dict[w] });
        }
        const row_data = { 'items' : row_list };
        render_card_template('page-context-search-template', 'PAGE_INFO', row_data);
    }
    render_data_template('', '', item_data);
    if (window.innerWidth < LG_BREAKPOINT) {
        const menuEl = document.getElementById('MENU');
        if (menuEl) {
            menuEl.style.display = (search_word.trim() === '') ? 'block' : 'none';
        }
    }
    window.scrollTo(0, 0);
    add_history('search', { 'category' : window.NAV_CATEGORY, 'search' : search_word });
}

function load_search_data() {
    window.ACTIVE_NAV = clear_link_active_state(window.ACTIVE_NAV);
    let search_word = document.getElementById('SEARCH_WORD').value;
    search_word = decodeURI(search_word);
    handle_search_word(search_word);
}

function init_search_listener() {
    const element = document.getElementById('SEARCH_WORD');
    element.addEventListener('input', load_search_data);
}

function load_search_history(data) {
    const search_word = data['search'];
    document.getElementById('SEARCH_WORD').value = search_word;
    handle_search_word(search_word);
}

function handle_context_search() {
    const select_list = plain_get_query_selector('select[id^=COL_]');
    const cols = select_list.length;
    const context_list = [];
    for (const select_element of select_list) {
        const option = select_element.options[select_element.selectedIndex].value;
        if (option === '' || option === undefined) continue;
        const new_option = option.replace(/\s/g, '');
        if (new_option === '' || new_option === undefined) continue;
        context_list.push(option);
    }
    load_context_search_data(context_list);
}

function play_ended() {
    const note_list = window.note_play_list;
    const note_index = window.note_play_index;
    const swara = note_list[note_index];
    const note_data = window.LANG_DATA['map']['notes'];
    const note = note_data[swara];
    const key_div = 'note' + note;
    plain_set_background_color(key_div, window.note_key_color);
    window.note_play_index += 1;
    if (window.note_play_index < window.note_play_list.length) {
        play_note();
    }
};

function play_note() {
    const note_list = window.note_play_list;
    const note_index = window.note_play_index;
    const swara = note_list[note_index];
    const note_data = window.LANG_DATA['map']['notes'];
    const note = note_data[swara];
    const key_div = 'note' + note;
    window.note_key_color = plain_get_background_color(key_div);
    plain_set_background_color(key_div, 'cyan');
    const note_audio = document.getElementById('NOTE_PLAY');
    const src = 'audio/' + note + '.mp3';
    note_audio.src = src;
    note_audio.currentTime = 0;
    note_audio.onended = play_ended;
    note_audio.play();
}

function play_notes(notes) {
    window.note_play_list = notes.split(' ');
    window.note_play_index = 0;
    play_note();
}

function render_youtube_video_info(id, video_data) {
    const info_list = [];
    let title = id;
    for (let key in video_data) {
        if (VIDEO_INFO_KEY_LIST.has(key)) {
            const value = video_data[key];
            if (key === 'title') {
                title = value;
            } else {
                info_list.push({ 'N' : key, 'C' : value });
            }
        }
    }
    const video_id = id.split('&')[0];
    info_list.push({ 'N' : 'id', 'C' : video_id });
    const image = video_data['thumbnail_url'];
    const info_data = { 'videoinfo' : info_list, 'videoimage' : { 'I' : video_id, 'P' : image } };
    const new_video_list = get_concert_info(id, '', '');
    if (new_video_list.length > 0) info_data['concert'] = new_video_list;
    render_modal_dialog(title, 'modal-videoinfo-template', info_data);
}

function get_youtube_video_info(id) {
    const url = `https://www.youtube.com/oembed?url=http://www.youtube.com/watch?v=${id}&format=json`
    fetch_url_data('VIDEO INFO', url, [ id ]);
}

function load_nav_data(category, element) {
    const menuEl = document.getElementById('MENU');
    if (menuEl) {
        if (category === 'about' && window.innerWidth < LG_BREAKPOINT) {
            menuEl.style.display = 'none';
            document.getElementById('CONTENT')?.scrollIntoView({ behavior: 'smooth' });
        } else if (category !== 'about') {
            menuEl.style.display = 'block';
        }
    }
    if (category !== 'about') window.NAV_CATEGORY = category;
    if (element !== undefined && category !== 'about') {
        window.ACTIVE_MENU = set_link_active_state(element, window.ACTIVE_MENU);
    }
    const url = `${category}.json`;
    fetch_url_data('NAV DATA', url, [ category ]);
}

function load_content_data(category, name, element, new_context_list) {
    if (window.innerWidth < LG_BREAKPOINT && (element !== undefined || new_context_list !== undefined)) {
        document.getElementById('CONTENT')?.scrollIntoView({ behavior: 'smooth' });
        const menuEl = document.getElementById('MENU');
        if (menuEl) menuEl.style.display = 'none';
    }
    if (element !== undefined) {
        window.ACTIVE_NAV = set_link_active_state(element, window.ACTIVE_NAV);
    }
    window.CONTENT_CATGEGORY = category;
    window.CONTENT_NAME = name;
    empty_content_data(category, name);
    const url = `${category}/${name}.json`;
    fetch_url_data('CONTENT DATA', url, [ category, name, new_context_list ]);
}

function show_startup_about(about_data) {
    if (!about_data || !Array.isArray(about_data.stats)) return;

    // Clone and translate labels without mutating ABOUT_DATA
    const startup_data = {
        title: about_data.title ? { ...about_data.title } : { N: 'About', I: 'info-circle' },
        stats: about_data.stats.map(item => ({ ...item }))
    };
    info_transliteration('about', startup_data);

    // Separate the 'Updated' timestamp from the main metric cards
    const metricStats = [];
    let updatedStat = null;
    for (const item of startup_data.stats) {
        if ((item.H || '').toLowerCase() === 'updated') {
            updatedStat = item;
        } else {
            metricStats.push(item);
        }
    }

    // Build sleek 2-column metric tiles
    const tilesHtml = metricStats.map(stat => `
      <div class="col-6">
        <div class="p-2 rounded-3 h-100 d-flex flex-column justify-content-center"
             style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(212, 175, 55, 0.22);">
          <div class="fw-bold fs-5" style="color: #f3c65f; letter-spacing: 0.3px;">${stat.C}</div>
          <div class="text-uppercase small" style="color: #a8b2c1; font-size: 0.72rem; letter-spacing: 0.8px;">${stat.N}</div>
        </div>
      </div>
    `).join('');

    const updatedHtml = updatedStat ? `
      <div class="mt-3 pt-2 d-flex justify-content-center align-items-center gap-2 small"
           style="border-top: 1px solid rgba(255, 255, 255, 0.08); color: #8c96a5; font-size: 0.78rem;">
        <i class="bi bi-clock-history" style="color: #d4af37;"></i>
        <span>${updatedStat.N}: <strong class="text-light fw-normal">${updatedStat.C}</strong></span>
      </div>
    ` : '';

    const splash = document.createElement('div');
    splash.id = 'STARTUP_SPLASH';
    splash.className = 'position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center p-3';
    splash.style.cssText = [
        'background: radial-gradient(circle at center, rgba(16, 22, 36, 0.88) 0%, rgba(7, 10, 18, 0.95) 100%);',
        'z-index: 3000;',
        'backdrop-filter: blur(8px);',
        'opacity: 0;',
        'transition: opacity 0.45s ease, transform 0.45s ease;',
        'cursor: pointer;'
    ].join(' ');

    splash.innerHTML = `
      <div id="STARTUP_SPLASH_CARD" class="rounded-4 shadow-lg text-center overflow-hidden"
           style="width: 100%; max-width: 440px; background: linear-gradient(145deg, #161d2f 0%, #0f1422 100%);
                  border: 1px solid rgba(212, 175, 55, 0.45); box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75);
                  transform: scale(0.96); transition: transform 0.45s ease;">

        <!-- Gold Accent Top Bar -->
        <div style="height: 4px; background: linear-gradient(90deg, #b8860b, #ffd700, #b8860b);"></div>

        <div class="p-4">
          <!-- Header -->
          <div class="mb-3">
            <div class="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
                 style="width: 48px; height: 48px; background: rgba(212, 175, 55, 0.12); border: 1px solid rgba(212, 175, 55, 0.35);">
              <i class="bi bi-music-note-beamed fs-4" style="color: #f3c65f;"></i>
            </div>
            <h4 class="fw-bold mb-1" style="color: #ffffff; letter-spacing: 0.4px;">
              Carnatic YouTube Collection
            </h4>
            <div class="small" style="color: #d4af37; letter-spacing: 1px; font-size: 0.75rem; text-transform: uppercase;">
              Archive &bull; Statistics
            </div>
          </div>

          <!-- Dynamic Stat Tiles -->
          <div class="row g-2 text-center">
            ${tilesHtml}
          </div>

          <!-- Updated Timestamp Footer -->
          ${updatedHtml}
        </div>
      </div>
    `;

    const dismiss = () => {
        if (!splash.parentNode) return;
        splash.style.opacity = '0';
        const card = document.getElementById('STARTUP_SPLASH_CARD');
        if (card) card.style.transform = 'scale(0.97)';
        setTimeout(() => splash.remove(), 450);
    };

    window.hide_startup_about = dismiss;
    splash.addEventListener('click', dismiss);
    document.body.appendChild(splash);

    // Smooth entrance animation
    requestAnimationFrame(() => {
        splash.style.opacity = '1';
        const card = document.getElementById('STARTUP_SPLASH_CARD');
        if (card) card.style.transform = 'scale(1)';
    });

    // Fallback: auto-dismiss after 6 seconds if no default song loads
    setTimeout(dismiss, 3000);
}

function load_init_data(data_set_list) {
    if (!Array.isArray(data_set_list)) return;
    const lang = window.RENDER_LANGUAGE;
    const [ id_data, about_data, lang_data, concert_data ] = data_set_list;
    window.ID_DATA = id_data;
    window.ABOUT_DATA = about_data;
    window.LANG_DATA = lang_data;
    show_startup_about(about_data);
    load_menu_data(lang, START_NAV_CATEGORY);
    if (window.default_video !== '') load_content_data(C_SINGLE, window.default_video);
    search_init();
}

async function fetch_url_data(name, url, args) {
    const url_data = await fetch_url(url);
    if (url_data === null) return null;
    if (name === 'NAV DATA') {
        const category = args[0];
        load_nav_fetch_data(category, url_data);
    } else if (name === 'LANG DATA') {
        window.LANG_DATA = url_data;
    } else if (name === 'CONTENT DATA') {
        const [ category, h_name, new_context_list ] = args;
        render_content_data(category, h_name, url_data, new_context_list);
        if (new_context_list === undefined) {
            add_history('content', { 'category' : category, 'name' : h_name });
        }
    } else if (name === 'SEARCH DATA') {
        search_load_fetch_data(url_data);
    } else if (name === 'VIDEO INFO') {
        const id = args[0];
        render_youtube_video_info(id, url_data);
    } else if (name === 'CONCERT DATA') {
        window.CONCERT_DATA = url_data;
    }
    return url_data;
}

/*
    Speech To Text
*/

function speech_to_text_init() {
    window.speech_recognizing = false;
    window.speech_final_transcript = '';
    window.speech_recognizing = false;
    window.speech_ignore_onend;
    window.speech_start_timestamp;
    if (!('webkitSpeechRecognition' in window)) {
        console.log('Speech not working:');
    } else {
        window.speech_recognition = new webkitSpeechRecognition();
        window.speech_recognition.continuous = true;
        window.speech_recognition.interimResults = true;

        window.speech_recognition.onstart = function() {
            window.speech_recognizing = true;
            console.log('Speech Starting:');
        };

        window.speech_recognition.onerror = function(event) {
            if (event.error === 'no-speech') {
                console.log('Speech Error: No Speech');
                window.speech_ignore_onend = true;
            }
            if (event.error === 'audio-capture') {
                console.log('Speech Error: Audio Capture');
              window.speech_ignore_onend = true;
            }
            if (event.error === 'not-allowed') {
                if (event.timeStamp - window.speech_start_timestamp < 100) {
                    console.log('Speech Error: Info Blocked');
                } else {
                    console.log('Speech Error: Info Denied');
                }
                window.speech_ignore_onend = true;
            }
        };

        window.speech_recognition.onend = function() {
            window.speech_recognizing = false;
            if (window.speech_ignore_onend) {
                console.log('Speech Error: Ignore End');
                return;
            }
            if (!window.speech_final_transcript) {
                console.log('Speech End:');
                return;
            }
        };

        window.speech_recognition.onresult = function(event) {
            let interim_transcript = '';
            /*
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    window.speech_final_transcript += event.results[i][0].transcript;
                } else {
                    interim_transcript += event.results[i][0].transcript;
                }
                console.log('Speech Interim: ' + event.resultIndex + ' ' + event.results.length + ' ' + event.results[i][0].transcript);
            }
            console.log('Speech Result: ' + event.resultIndex + ' ' + event.results.length + ' ' + interim_transcript);
            */
            if (event.results.length > 0) {
                window.speech_final_transcript = event.results[0][0].transcript;
            } else {
                window.speech_final_transcript = '';
            }
            if (window.speech_final_transcript || interim_transcript) {
                window.speech_recognition.stop();
                toggle_icon('MIC_IMAGE', 'mic', 'mic-mute');
                document.getElementById('SEARCH_WORD').value = window.speech_final_transcript;
                // console.log('Speech Final: ' + window.speech_final_transcript);
                load_search_data();
            }
        };
    }
}

function speech_start(event) {
    if (!('webkitSpeechRecognition' in window)) return;
    if (window.speech_recognizing) {
        window.speech_recognition.stop();
        return;
    }
    const lang = window.RENDER_LANGUAGE;
    const iso_lang = window.LANG_DATA['map']['iso'][lang];
    window.speech_final_transcript = '';
    window.speech_recognition.lang = iso_lang;
    window.speech_recognition.start();
    window.speech_ignore_onend = false;
    window.speech_start_timestamp = event.timeStamp;
    toggle_icon('MIC_IMAGE', 'mic-mute', 'mic');
}

function load_keyboard(event) {
    set_input_keyboard(window.LANG_DATA['map']['keyboard']);
    get_bs_modal('LANG_KBD').show();
}

function handle_history_context(data) {
    const context = data['context'];
    if (context === 'content') {
        load_content_data(data['category'], data['name']);
    } else if (context === 'nav') {
        load_nav_data(data['category']);
    } else if (context === 'search') {
        load_search_history(data);
    }
}

function handle_popstate(e) {
    const data = e.state;
    if (data === null || data === undefined) return;
    // console.log('POP: ', e);
    window.indic_popstate = true;
    handle_history_context(data);
    const lang = data['language'];
    // set_language({ 'value' : lang });
}

function add_history(context, data) {
    const url = window.collection_name + '.html';
    data['language'] = window.GOT_LANGUAGE;
    if (!window.indic_popstate) {
        data['context'] = context;
        const c_name = capitalize_word(data['category']);
        let title = `${HISTORY_TITLE}: ${c_name}`;
        const name = data['name'];
        if (name !== undefined) title += ' ' + name;
        // console.log('PUSH: ', data, window.indic_popstate);
        history.pushState(data, title, url);
    }
    window.history_data = data;
    window.indic_popstate = false;
}

function load_youtube_frame() {
    const value = plain_get_attr('FRAME_PLAYER', 'data-src');
    plain_set_attr('FRAME_PLAYER', 'src', value);
    youtube_player_init();
}

function scroll_to_top() {
    window.IS_SCROLLING_TO_TOP = true;

    const state = window.VIDEO_RENDER_STATE;
    if (state && state.start > 0) {
        const container = document.getElementById('PAGE_VIDEOS_LIST');
        if (container) {
            state.start = 0;
            state.end = Math.min(state.folders.length, FOLDER_BATCH_SIZE);
            container.innerHTML = render_folder_slice(0, state.end);
            update_folder_nav_buttons();
        }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    setTimeout(() => {
        window.IS_SCROLLING_TO_TOP = false;
    }, 800);
}

function collection_init(config) {
    const [ lang, got_lang ] = LANG_PARAMS;
    window.collection_name = config.collection;
    window.default_video = config.defaultSong;

    const youtubeUrl = `https://www.youtube.com/embed/${config.defaultVideoId}?enablejsapi=1`;
    plain_set_attr('FRAME_PLAYER', 'data-src', youtubeUrl);
    setTimeout(load_youtube_frame, 0);

    const elements = document.getElementsByTagName('html');
    window.COLOR_SCHEME = elements[0].getAttribute('data-bs-theme');
    window.RENDER_LANGUAGE = lang;
    window.GOT_LANGUAGE = got_lang;
    window.history_data = undefined;
    window.indic_popstate = false;

    window.NAV_SCROLL_SPY = null;
    window.ACTIVE_MENU = null;
    window.ACTIVE_NAV = null;

    const item_list = CATEGORY_DICT['categories'];
    for (const obj of item_list) {
        MENU_ICON_DICT[obj.C] = obj.I;
    }

    sessionStorage.clear();
    window.addEventListener('storage', on_storage_event, false);
    window.addEventListener('popstate', handle_popstate);
    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (scrollTicking || window.IS_SCROLLING_TO_TOP || window.IS_JUMPING_FOLDER) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
            const state = window.VIDEO_RENDER_STATE;
            if (state && !window.IS_SCROLLING_TO_TOP && !window.IS_JUMPING_FOLDER) {
                if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 600)) {
                    append_folder_batch();
                } else if (state.start > 0) {
                    const listEl = document.getElementById('PAGE_VIDEOS_LIST');
                    if (listEl && listEl.getBoundingClientRect().top > -200) {
                        prepend_folder_batch();
                    }
                }
            }
            scrollTicking = false;
        });
    }, { passive: true });

    document.getElementById('DIALOG_BOX').addEventListener('hidden.bs.modal', function () {
        document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
        document.body.classList.remove('modal-open');
        document.body.style.removeProperty('overflow');
        document.body.style.removeProperty('padding-right');
    });

    transliterator_init();

    const l_lang = lang.toLowerCase();
    const url_list = [ fetch_url_data('ID DATA', 'id.json'),
                       fetch_url_data('ABOUT DATA', 'about.json'),
                       fetch_url_data('LANG DATA', `${l_lang}_map.json`),
                       fetch_url_data('CONCERT DATA', 'concert.json'),
                     ];
    Promise.all(url_list).then((data_set_list) => { load_init_data(data_set_list); });
}

