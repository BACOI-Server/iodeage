#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Rebuild index.html: keep all existing content, add the 2.5D parallax scenes."""
import re, sys, io

src = io.open("index.html", encoding="utf-8").read()
orig = src

def must_replace(text, old, new, tag):
    n = text.count(old)
    if n != 1:
        raise SystemExit("marker %s count=%d" % (tag, n))
    return text.replace(old, new)

# ---------------------------------------------------------------- 1. head
css = """
<link rel="stylesheet" href="styles.css">
<link rel="preload" as="image" href="assets/scene/dawn-far.webp" type="image/webp">
<noscript><style>.reveal{opacity:1 !important;transform:none !important}</style></noscript>
"""
src, k = re.subn(r"\n<style>.*?</style>\n", css, src, flags=re.S)
assert k == 1, "style block: %d" % k

src = src.replace('<meta name="theme-color" content="#0d2b3e">',
                  '<meta name="theme-color" content="#040d15">')

# ---------------------------------------------------------------- 2. header
start = src.index('<header class="site-header">')
end = src.index('</header>', start) + len('</header>')
header = '''<header class="site-header" id="site-header">
  <div class="wrap">
    <a class="brand" href="#top" aria-label="영덕대게.kr 처음으로">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M2 24c3 0 3-3 6-3s3 3 6 3 3-3 6-3 3 3 6 3 3-3 6-3" fill="none" stroke="#5ec8c4" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M2 30c3 0 3-3 6-3s3 3 6 3 3-3 6-3 3 3 6 3 3-3 6-3" fill="none" stroke="#2f7d8c" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="16" cy="12" r="8" fill="#c8452f"/>
        <circle cx="10" cy="6.5" r="2.4" fill="#c8452f"/>
        <circle cx="22" cy="6.5" r="2.4" fill="#c8452f"/>
        <circle cx="13" cy="11" r="1.5" fill="#fff"/>
        <circle cx="19" cy="11" r="1.5" fill="#fff"/>
      </svg>
      <span>영덕대게.kr<small>이오대게 하저점 · 영덕 관광 코스</small></span>
    </a>
    <div class="head-actions">
      <a class="btn btn-sm btn-ghost" href="tel:+8250714658838">전화</a>
      <a class="btn btn-sm btn-naver" href="https://m.place.naver.com/restaurant/1090286096/booking" target="_blank" rel="noopener noreferrer">예약</a>
      <button class="nav-toggle" type="button" data-open-toc aria-expanded="false" aria-controls="toc">
        <span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>목차
      </button>
    </div>
  </div>
</header>

<dialog class="toc" id="toc" aria-labelledby="toc-title">
  <div class="toc-head">
    <h2 id="toc-title">이오대게 하저점 안내</h2>
    <button class="toc-close" type="button" data-close-toc aria-label="목차 닫기">×</button>
  </div>
  <ul>
    <li><a href="#store">매장 정보</a></li>
    <li><a href="#store-photos">매장 사진</a></li>
    <li><a href="#courses">관광 코스 4가지</a></li>
    <li><a href="#distances">명소 거리</a></li>
    <li><a href="#spots">명소 안내</a></li>
    <li><a href="#book">예약 안내</a></li>
    <li><a href="#directions">오시는 길</a></li>
    <li><a href="#faq">자주 묻는 질문</a></li>
    <li><a href="#sources">정보 기준</a></li>
  </ul>
</dialog>'''
src = src[:start] + header + src[end:]

# ---------------------------------------------------------------- 3. hero
start = src.index('<section class="hero"')
end = src.index('</section>', start) + len('</section>')
hero = '''<section class="cine" id="top" aria-labelledby="hero-title">
    <div class="stage">

      <div class="layer sky" data-speed="0.10">
        <img src="assets/scene/dawn-far.webp" width="1672" height="941" fetchpriority="high"
             alt="새벽 동해 바다와 수평선을 표현한 일러스트 배경">
      </div>

      <div class="layer sun" data-speed="0.16" aria-hidden="true"></div>

      <div class="layer gulls" data-speed="0.26" aria-hidden="true">
        <svg viewBox="0 0 600 200" fill="none" stroke="currentColor" stroke-linecap="round">
          <g stroke-width="3.2"><path d="M60 62q13-12 26 0"/><path d="M86 62q13-12 26 0"/></g>
          <g stroke-width="2.6"><path d="M252 32q10-9 20 0"/><path d="M272 32q10-9 20 0"/></g>
          <g stroke-width="3"><path d="M402 88q15-14 30 0"/><path d="M432 88q15-14 30 0"/></g>
          <g stroke-width="2.4"><path d="M506 42q9-8 18 0"/><path d="M524 42q9-8 18 0"/></g>
          <g stroke-width="2.8"><path d="M172 124q12-11 24 0"/><path d="M196 124q12-11 24 0"/></g>
        </svg>
      </div>

      <div class="layer jetty" data-speed="0.36" aria-hidden="true">
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMinYMax meet">
          <defs>
            <radialGradient id="beacon" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffe0ab" stop-opacity=".95"/>
              <stop offset="45%" stop-color="#ffbe73" stop-opacity=".45"/>
              <stop offset="100%" stop-color="#ffbe73" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <path fill="currentColor" d="M0 220V158c58-8 118-13 198-16l230-9c40-2 72-3 92-3v90z"/>
          <path fill="none" stroke="#e9bb6d" stroke-opacity=".22" stroke-width="1.6"
                d="M0 158c58-8 118-13 198-16l230-9c40-2 72-3 92-3"/>
          <path fill="currentColor" d="M505 129l3-57h16l3 57z"/>
          <path fill="currentColor" d="M501 73l12-14 13 14z"/>
          <circle cx="514" cy="68" r="16" fill="url(#beacon)"/>
          <g fill="currentColor">
            <ellipse cx="70" cy="146" rx="21" ry="15"/>
            <ellipse cx="108" cy="150" rx="17" ry="12"/>
            <ellipse cx="142" cy="147" rx="14" ry="10"/>
            <ellipse cx="176" cy="151" rx="12" ry="9"/>
          </g>
          <g fill="none" stroke="#e9bb6d" stroke-opacity=".12" stroke-width="1.4">
            <path d="M70 133c10-4 18 2 20 12"/>
            <path d="M108 139c8-3 15 2 16 10"/>
          </g>
        </svg>
      </div>

      <div class="layer waves" data-speed="0.62" aria-hidden="true">
        <img src="assets/scene/dawn-waves.jpg" width="1672" height="941" alt="">
      </div>

      <div class="layer scrim" aria-hidden="true"></div>

      <div class="layer hero-copy" data-speed="0.22">
        <div class="wrap">
          <p class="eyebrow">Yeongdeok · Ganggu-myeon</p>
          <h1 class="cover" id="hero-title">대게 한 상 다음에,<br><em>바다와 숲으로</em> 이어지는 영덕</h1>
          <p class="lead">
            경북 영덕군 강구면 영덕대게로 451, <strong>이오대게 하저점</strong>을 기준점으로 다시 짠 영덕 관광 코스 4가지입니다.
            하저해수욕장은 차로 1분, 해맞이공원은 10분, 벌영리 메타세쿼이아 길은 25분, 팔각산은 37분.
            이동 시간은 모두 실제 도로 조회값으로 넣었습니다.
          </p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="tel:+8250714658838">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>
              0507-1465-8838 전화
            </a>
            <a class="btn btn-naver" href="https://m.place.naver.com/restaurant/1090286096/booking" target="_blank" rel="noopener noreferrer">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 4v5h2V9.9L12.3 13H14V8h-2v3.1L8.7 8H7z"/></svg>
              네이버 예약
            </a>
            <a class="btn btn-ghost" href="#courses">코스 4가지 보기</a>
          </div>
        </div>
      </div>

      <div class="layer rocks" data-speed="0.9" aria-hidden="true">
        <svg viewBox="0 0 420 300" preserveAspectRatio="xMinYMax meet">
          <path fill="currentColor" d="M0 300V168l34-10 36 18 26-24 42 16 28-28 32 24 34-16 32 34 36-10 36 34 36-10 48 40v64z"/>
          <path fill="none" stroke="#8fb3bd" stroke-opacity=".16" stroke-width="1.6"
                d="M0 168l34-10 36 18 26-24 42 16 28-28 32 24 34-16 32 34 36-10 36 34 36-10 48 40"/>
        </svg>
      </div>

      <div class="layer grass" data-speed="1.1" aria-hidden="true">
        <svg viewBox="0 0 360 300" preserveAspectRatio="xMaxYMax meet">
          <path fill="currentColor" d="M0 300v-42c58-14 116-10 178-22 62-12 122 4 182-6v70z"/>
          <g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round">
            <path d="M300 258c-4-52 6-98 26-140"/>
            <path d="M318 260c2-56 18-96 32-120"/>
            <path d="M282 262c-10-44-4-84 12-116"/>
            <path d="M334 262c6-44 22-78 24-96"/>
            <path d="M262 264c-14-34-12-66-2-92"/>
            <path d="M244 266c-12-28-14-52-6-74"/>
          </g>
        </svg>
      </div>

      <div class="layer grain" aria-hidden="true"></div>

      <ul class="hero-facts">
        <li><b>영업시간</b><span>09:00 – 21:00</span></li>
        <li><b>라스트오더</b><span>20:30</span></li>
        <li><b>주차</b><span>매장 앞 무료 20대</span></li>
        <li><b>반려동물</b><span>1층 애견 전용 룸</span></li>
      </ul>
    </div>
  </section>'''
src = src[:start] + hero + src[end:]

# hero-facts duplicated inside old hero? removed with hero block. Also remove the old <div id="top"></div>
src = src.replace('  <div id="top"></div>\n\n', '')

# ---------------------------------------------------------------- 4. gallery -> scene 2
g_start = src.index('      <div class="gallery-head" id="store-photos">')
g_end = src.index('      <div class="book-strip">', g_start)
gallery_old = src[g_start:g_end]
assert 'daege-steam.jpg' in gallery_old and gallery_old.count('<figure') == 8, gallery_old.count('<figure')
src = src[:g_start] + src[g_end:]

scene2 = '''  <section class="scene scene--table" id="store-photos" aria-labelledby="photos-title">
    <div class="scene-bg" data-parallax="0.16" aria-hidden="true">
      <img src="images/scene/hall-wide.jpg" width="1600" height="1132" alt="" loading="lazy">
    </div>
    <div class="scene-veil" aria-hidden="true"></div>
    <canvas id="steam" aria-hidden="true"></canvas>
    <div class="wrap">
      <div class="scene-head">
        <p class="sec-tag">Store photos</p>
        <h2 id="photos-title">김이 피어오르는 대게, 창밖은 하저 바다</h2>
        <p>매장에서 촬영한 실제 사진 여덟 장입니다. 대게찜에서 게딱지 내장볶음밥으로 넘어가는 동안 통창 너머로는 바다가 계속 보입니다. 카드에 마우스를 올리면 살짝 기울고, 스크롤하면 층마다 다른 속도로 흐릅니다.</p>
      </div>

      <div class="tilt-field">
        <figure class="tilt-card">
          <img src="images/store-parking.jpg" width="1200" height="866" loading="lazy" decoding="async"
               alt="이오대게 하저점 매장 앞 전면 주차장에 차량이 주차된 모습">
          <figcaption>매장 앞 전면 무료 주차 — 차에서 내려 바로 입구로 들어갑니다.</figcaption>
        </figure>
        <figure class="tilt-card">
          <img src="images/hall-oceanview.jpg" width="1200" height="849" loading="lazy" decoding="async"
               alt="이오대게 하저점 매장 내부 홀, 창 너머로 바다가 보이는 좌석">
          <figcaption>블루 &amp; 화이트 홀 — 창가 쪽으로 하저 바다가 보입니다.</figcaption>
        </figure>
        <figure class="tilt-card">
          <img src="images/store-exterior.jpg" width="1200" height="1200" loading="lazy" decoding="async"
               alt="영덕대게로 변에서 본 이오대게 하저점 외관과 간판">
          <figcaption>영덕대게로에서 본 매장 외관</figcaption>
        </figure>
        <figure class="tilt-card">
          <img src="images/store-night.jpg" width="1200" height="1200" loading="lazy" decoding="async"
               alt="해가 진 뒤 불을 켠 이오대게 하저점 외관">
          <figcaption>해가 진 뒤의 매장 외관 · 21:00까지 영업</figcaption>
        </figure>
        <figure class="tilt-card">
          <img src="images/daege-steam.jpg" width="1200" height="1165" loading="lazy" decoding="async"
               alt="접시에 담아 낸 대게찜, 다리 살과 몸통·게딱지 속 알">
          <figcaption>대게찜 — 다리 살과 몸통, 게딱지 속 알까지.</figcaption>
        </figure>
        <figure class="tilt-card">
          <img src="images/table-course.jpg" width="1200" height="1200" loading="lazy" decoding="async"
               alt="대게 다리와 해산물, 반찬이 한상 차려진 이오대게 하저점 상차림">
          <figcaption>대게 코스 상차림 한 상</figcaption>
        </figure>
        <figure class="tilt-card">
          <img src="images/hwe-plate.jpg" width="1003" height="1200" loading="lazy" decoding="async"
               alt="회와 대게를 담아 낸 회 상차림 접시">
          <figcaption>회 상차림</figcaption>
        </figure>
        <figure class="tilt-card">
          <img src="images/donkatsu-hwe.jpg" width="935" height="1200" loading="lazy" decoding="async"
               alt="수제 이오돈가스와 이오물회, 창가 자리에서 바다를 보며 놓인 상차림">
          <figcaption>수제 이오돈가스와 이오물회 — 창가 자리에서</figcaption>
        </figure>
      </div>

      <p class="scene-foot">사진 설명은 사진에 실제로 보이는 것만 적었습니다.</p>
    </div>
  </section>

'''
# insert scene2 right before the courses section
marker = '  <section id="courses"'
assert src.count(marker) == 1
src = src.replace(marker, scene2 + marker)

# ---------------------------------------------------------------- 5. scene 3 -> before directions
scene3 = '''  <section class="scene scene--night" id="book" aria-labelledby="book-title">
    <div class="scene-bg" data-parallax="0.2" aria-hidden="true">
      <img src="images/scene/night-wide.jpg" width="1600" height="1024" alt="" loading="lazy">
    </div>
    <div class="scene-veil" aria-hidden="true"></div>
    <div class="bokeh" aria-hidden="true">
      <i style="left:12%;top:30%;width:9px;height:9px"></i>
      <i style="left:24%;top:52%;width:6px;height:6px;animation-delay:-2.4s"></i>
      <i style="left:47%;top:38%;width:12px;height:12px;animation-delay:-4.1s"></i>
      <i style="left:62%;top:26%;width:7px;height:7px;animation-delay:-1.2s"></i>
      <i style="left:78%;top:44%;width:10px;height:10px;animation-delay:-3.3s"></i>
      <i style="left:88%;top:22%;width:6px;height:6px;animation-delay:-5.6s"></i>
      <i style="left:36%;top:20%;width:5px;height:5px;animation-delay:-6.2s"></i>
    </div>
    <div class="wrap">
      <div class="night-card">
        <p class="sec-tag">Reservation</p>
        <h2 id="book-title">밤 아홉 시까지, 바다가 보이는 자리</h2>
        <p class="night-hours"><strong>09:00 – 21:00</strong><span>라스트오더 20:30 · 연중 같은 시간에 엽니다</span></p>
        <p>단체나 주말 방문이라면 날짜와 시간을 먼저 잡아 두세요. 네이버 예약에서 바로 확정되거나, 전화로 자리와 시간을 확인할 수 있습니다.</p>
        <div class="night-actions">
          <a class="btn btn-naver" href="https://m.place.naver.com/restaurant/1090286096/booking" target="_blank" rel="noopener noreferrer">네이버 예약</a>
          <a class="btn btn-primary" href="tel:+8250714658838">0507-1465-8838 전화</a>
          <a class="btn btn-ghost" href="https://www.google.com/maps/dir/?api=1&amp;destination=36.3859354,129.4061105" target="_blank" rel="noopener noreferrer">하저점까지 길찾기</a>
        </div>
        <ul class="chips">
          <li>매장 앞 무료 주차 20대</li>
          <li>1층 애견 전용 룸</li>
          <li>블루 &amp; 화이트 통창 오션뷰</li>
          <li>영덕대게로 451</li>
        </ul>
      </div>
    </div>
  </section>

'''
marker = '  <section id="directions"'
assert src.count(marker) == 1
src = src.replace(marker, scene3 + marker)

# ---------------------------------------------------------------- 6. section classes
for sid in ['store', 'courses', 'distances', 'spots', 'directions', 'faq', 'sources']:
    old = '<section id="%s"' % sid
    assert src.count(old) == 1, sid
    cls = 'block alt' if sid in ('courses', 'directions') else 'block'
    src = src.replace(old, '<section class="%s" id="%s"' % (cls, sid))

# reveal on section heads and cards
src = src.replace('<div class="sec-head">', '<div class="sec-head reveal">')
src = src.replace('<article class="course ', '<article class="course reveal ')
src = src.replace('<div class="spot">', '<div class="spot reveal">')
src = src.replace('<div class="reason">', '<div class="reason reveal">')

# ---------------------------------------------------------------- 7. script
assert '</body>' in src
src = src.replace('</body>', '<script src="app.js" defer></script>\n</body>')

io.open("index.html", "w", encoding="utf-8").write(src)
print("written", len(src), "chars")
print("figures:", src.count('<figure class="tilt-card"'))
