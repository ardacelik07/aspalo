/**
 * KVKK form consents + WhatsApp prefill (shared).
 * Commercial channels are listed once so they can be edited in one place.
 */
(function (global) {
    'use strict';

    /** Contact-form aydınlatma notice version sent with each submission. */
    var NOTICE_VERSION = '2026-11-25';
    /** Commercial electronic message open-consent text version (doc 05). */
    var COMMERCIAL_TEXT_VERSION = '2026-11-25';

    /**
     * DRAFT — not yet lawyer-approved. Edit only this string when counsel signs off.
     */
    var WHATSAPP_PREFILL =
        "Merhaba, Aspalo'ya hoş geldiniz. Kişisel verilerinizin işlenmesine ilişkin Aydınlatma Metni'ne https://aspalo.com/kvkk/aydinlatma-metni adresinden ulaşabilirsiniz. Size nasıl yardımcı olabiliriz?";

    /**
     * Commercial electronic message channels from doc 05.
     * Remove or comment an entry (e.g. phone) if Aspalo does not use that channel.
     */
    var COMMERCIAL_CHANNELS = [
        { id: 'sms', label: 'SMS yoluyla' },
        { id: 'email', label: 'E-posta yoluyla' },
        { id: 'whatsapp', label: "WhatsApp'tan mesaj gönderimi yoluyla" },
        { id: 'phone', label: 'Telefon araması yoluyla' }
    ];

    var NOTICE_URL = '/kvkk/iletisim-formu-aydinlatma-metni/';
    var AYDINLATMA_URL = '/kvkk/aydinlatma-metni/';
    var COMMERCIAL_FULL_URL = '/kvkk/ticari-elektronik-ileti-acik-riza-metni/';

    function t(key, fallback) {
        if (global.AspaloI18n) {
            var value = global.AspaloI18n.t(key);
            if (value) return value;
        }
        return fallback || '';
    }

    function commercialIntroHtml() {
        return ''
            + '<div class="kvkk-commercial-copy">'
            + '<p>Aspalo Bilişim Teknolojileri Sanayi ve Ticaret Limited Şirketi (“Aspalo” veya “Şirket”) 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) kapsamında kişisel verilerinizi veri sorumlusu sıfatıyla işlemektedir.</p>'
            + '<p>Bu açık rıza metni ile tarafınıza ticari elektronik ileti gönderimleri yapılması kapsamında kişisel verilerinizi işlemek için açık rızanızı soruyoruz. Açık rıza vermeniz halinde kimlik (ad, soyadı) ve iletişim (telefon numarası, e-posta adresi) verileriniz, tarafımızla paylaştığınız iletişim kanalları vasıtasıyla sizi reklam, tanıtım, kampanya ve fırsatlar hakkında haberdar edebilmemiz amacıyla işlenmektedir. Kişisel verileriniz, elektronik ortamda doldurulan formlar, SMS ve e-posta yoluyla toplanmaktadır. Kişisel verileriniz KVKK’daki kurallara uygun olarak, Ticari İletişim ve Ticari Elektronik İletiler Hakkında Yönetmelik kapsamındaki bildirim yükümlülüğümüzü yerine getirebilmek amacıyla İleti Yönetim Sistemi A.Ş. ile paylaşılmaktadır.</p>'
            + '<p>Ticari elektronik ileti gönderimleri kapsamında kişisel verilerinizin işlenmesi hakkında detaylı bilgi almak için <a href="' + AYDINLATMA_URL + '" target="_blank" rel="noopener noreferrer">Aydınlatma Metni’ne buradan ulaşabilirsiniz</a>.</p>'
            + '<p>Ticari elektronik ileti gönderimleri için verdiğiniz rızayı, dilediğiniz zaman Şirketimize e-posta veya posta yoluyla başvurarak geri alabilirsiniz:</p>'
            + '<ul class="kvkk-commercial-contact">'
            + '<li>Veri Sorumlusu: Aspalo Bilişim Teknolojileri Sanayi ve Ticaret Limited Şirketi</li>'
            + '<li>Adres: Soğuksu Mahallesi, 310 Sk., No:6 K:4 D:10 Muratpaşa/Antalya</li>'
            + '<li>E-posta: <a href="mailto:info@aspalo.com">info@aspalo.com</a></li>'
            + '</ul>'
            + '<p class="kvkk-commercial-full"><a href="' + COMMERCIAL_FULL_URL + '" target="_blank" rel="noopener noreferrer">' + t('kvkk_commercial_full_link', 'Tam metni görüntüle') + '</a></p>'
            + '</div>';
    }

    function channelRowsHtml(prefix) {
        return COMMERCIAL_CHANNELS.map(function (ch) {
            var name = prefix + '-commercial-' + ch.id;
            return ''
                + '<fieldset class="kvkk-channel" data-commercial-channel="' + ch.id + '">'
                + '<legend>' + ch.label + '</legend>'
                + '<label class="kvkk-radio"><input type="radio" name="' + name + '" value="granted"> Açık Rıza Veriyorum</label>'
                + '<label class="kvkk-radio"><input type="radio" name="' + name + '" value="denied"> Açık Rıza Vermiyorum</label>'
                + '</fieldset>';
        }).join('');
    }

    /**
     * HTML block for required aydınlatma checkbox + optional commercial consent.
     * @param {string} prefix unique id prefix (e.g. "demo", "partner")
     */
    function buildConsentHtml(prefix) {
        return ''
            + '<div class="kvkk-consent" data-kvkk-consent="' + prefix + '">'
            + '<div class="kvkk-notice">'
            + '<label class="kvkk-check">'
            + '<input type="checkbox" id="' + prefix + '-kvkk-notice" name="kvkk_notice_accepted" value="1" required>'
            + '<span><a href="' + NOTICE_URL + '" target="_blank" rel="noopener noreferrer">Aydınlatma Metni</a>’ni okudum, anladım.</span>'
            + '</label>'
            + '<p class="kvkk-error" id="' + prefix + '-kvkk-error" hidden role="alert"></p>'
            + '</div>'
            + '<details class="kvkk-commercial">'
            + '<summary>' + t('kvkk_commercial_summary', 'Ticari elektronik ileti açık rızası (isteğe bağlı)') + '</summary>'
            + commercialIntroHtml()
            + '<div class="kvkk-channels" id="' + prefix + '-commercial-channels">'
            + channelRowsHtml(prefix)
            + '</div>'
            + '</details>'
            + '</div>';
    }

    function readCommercialChoices(prefix) {
        var out = {};
        COMMERCIAL_CHANNELS.forEach(function (ch) {
            var checked = document.querySelector('input[name="' + prefix + '-commercial-' + ch.id + '"]:checked');
            out[ch.id] = checked ? checked.value : 'no_answer';
        });
        return out;
    }

    function validateNotice(prefix) {
        var box = document.getElementById(prefix + '-kvkk-notice');
        var err = document.getElementById(prefix + '-kvkk-error');
        if (box && box.checked) {
            if (err) {
                err.hidden = true;
                err.textContent = '';
            }
            return true;
        }
        if (err) {
            err.hidden = false;
            err.textContent = t('kvkk_notice_required', 'Devam etmek için Aydınlatma Metni’ni okuduğunuzu onaylamanız gerekir.');
        }
        if (box) {
            try { box.focus(); } catch (e) {}
        }
        return false;
    }

    function appendConsentFields(fd, prefix, contact) {
        var ts = new Date().toISOString();
        var pageUrl = global.location ? String(global.location.href) : '';
        var commercial = readCommercialChoices(prefix);
        fd.append('kvkk_notice_accepted', 'true');
        fd.append('kvkk_notice_version', NOTICE_VERSION);
        fd.append('kvkk_notice_timestamp', ts);
        fd.append('kvkk_page_url', pageUrl);
        fd.append('commercial_consent_version', COMMERCIAL_TEXT_VERSION);
        fd.append('commercial_consent_timestamp', ts);
        COMMERCIAL_CHANNELS.forEach(function (ch) {
            fd.append('commercial_' + ch.id, commercial[ch.id]);
        });
        fd.append('commercial_consent_json', JSON.stringify({
            version: COMMERCIAL_TEXT_VERSION,
            timestamp: ts,
            page_url: pageUrl,
            contact: {
                name: (contact && contact.name) || '',
                email: (contact && contact.email) || '',
                phone: (contact && contact.phone) || ''
            },
            channels: commercial
        }));
        return {
            notice_version: NOTICE_VERSION,
            notice_timestamp: ts,
            page_url: pageUrl,
            commercial: commercial,
            commercial_version: COMMERCIAL_TEXT_VERSION
        };
    }

    function resetConsent(prefix) {
        var box = document.getElementById(prefix + '-kvkk-notice');
        if (box) box.checked = false;
        var err = document.getElementById(prefix + '-kvkk-error');
        if (err) {
            err.hidden = true;
            err.textContent = '';
        }
        COMMERCIAL_CHANNELS.forEach(function (ch) {
            document.querySelectorAll('input[name="' + prefix + '-commercial-' + ch.id + '"]').forEach(function (el) {
                el.checked = false;
            });
        });
    }

    function whatsappUrl(phoneE164) {
        var phone = String(phoneE164 || '').replace(/\D/g, '');
        var text = encodeURIComponent(WHATSAPP_PREFILL);
        return 'https://wa.me/' + phone + (text ? '?text=' + text : '');
    }

    function paintLabels() {
        document.querySelectorAll('.kvkk-commercial > summary').forEach(function (el) {
            el.textContent = t('kvkk_commercial_summary', 'Ticari elektronik ileti açık rızası (isteğe bağlı)');
        });
        document.querySelectorAll('.kvkk-commercial-full a').forEach(function (el) {
            el.textContent = t('kvkk_commercial_full_link', 'Tam metni görüntüle');
        });
    }

    if (global.AspaloI18n && typeof global.AspaloI18n.onLanguageChange === 'function') {
        global.AspaloI18n.onLanguageChange(paintLabels);
    }

    global.AspaloLegalConsent = {
        NOTICE_VERSION: NOTICE_VERSION,
        COMMERCIAL_TEXT_VERSION: COMMERCIAL_TEXT_VERSION,
        COMMERCIAL_CHANNELS: COMMERCIAL_CHANNELS,
        WHATSAPP_PREFILL: WHATSAPP_PREFILL,
        NOTICE_URL: NOTICE_URL,
        buildConsentHtml: buildConsentHtml,
        validateNotice: validateNotice,
        appendConsentFields: appendConsentFields,
        readCommercialChoices: readCommercialChoices,
        resetConsent: resetConsent,
        whatsappUrl: whatsappUrl,
        paint: paintLabels
    };
})(window);
