{
  "id": "betmen_ua",
  "version": "1.0.0",
  "name": "Betmen UA",
  "description": "Автоматичний вибір української доріжки/субтитрів у Lampa",
  "author": "Serhii",
  "url": "plugin.js",
  "min_lampa_version": "2.0.0",
  "icon": "icon.png"
}
(function () {
    'use strict';

    var plugin = function () {
        var default_params = { force_ukr: false };

        function getParams() {
            var saved = Lampa.Storage.get('plugin_betmen_ua');
            if (!saved) {
                Lampa.Storage.set('plugin_betmen_ua', default_params);
                return default_params;
            }
            try {
                return Object.assign({}, default_params, JSON.parse(saved));
            } catch (e) {
                return default_params;
            }
        }

        function setParams(params) {
            Lampa.Storage.set('plugin_betmen_ua', JSON.stringify(params));
        }

        function settings() {
            var params = getParams();
            var block = $('<div class="setting-block"></div>');
            var label = $('<div class="setting-label">Примусовий вибір української</div>');
            var checkbox = $('<label class="setting-switch"><input type="checkbox" ' + (params.force_ukr ? 'checked' : '') + '><span></span></label>');

            checkbox.find('input').on('change', function () {
                params.force_ukr = this.checked;
                setParams(params);
                Lampa.Noty.show('Betmen UA: ' + (params.force_ukr ? 'включено' : 'вимкнено'));
            });

            block.append(label).append(checkbox);
            return block;
        }

        function isUkrainian(text) {
            if (!text) return false;
            var t = text.toLowerCase();
            return t.includes('uk') || t.includes('ukr') || t.includes('укра') || t.includes('ukrain');
        }

        function trySelectUkrainian(player) {
            var params = getParams();
            if (!params.force_ukr) return;

            if (player.audio) {
                for (var a of player.audio) {
                    if (isUkrainian(a.lang) || isUkrainian(a.title)) {
                        if (typeof player.setAudio === 'function') {
                            player.setAudio(a.id);
                            Lampa.Noty.show('Вибрано українське аудіо');
                            return;
                        }
                    }
                }
            }

            if (player.subtitles) {
                for (var s of player.subtitles) {
                    if (isUkrainian(s.lang) || isUkrainian(s.title)) {
                        if (typeof player.setSubtitle === 'function') {
                            player.setSubtitle(s.id);
                            Lampa.Noty.show('Увімкнено українські субтитри');
                            return;
                        }
                    }
                }
            }
        }

        function initEvents() {
            if (Lampa.Event) {
                Lampa.Event.subscribe('player.prepare', trySelectUkrainian);
                Lampa.Event.subscribe('player.start', trySelectUkrainian);
            }
        }

        return {
            id: 'betmen_ua',
            name: 'Betmen UA',
            init: initEvents,
            start: function () {},
            settings: settings
        };
    };

    if (typeof Lampa !== 'undefined' && typeof Lampa.Plugin === 'function') {
        Lampa.Plugin.add(plugin());
    } else {
        window.builtin_plugins = window.builtin_plugins || [];
        window.builtin_plugins.push(plugin());
    }
})();
