import React, { useEffect } from 'react';
import { useStore } from './game/store';
import { setLang, detectLanguage, onLangChange } from './i18n';
import { Splash, LangSelect, Auth, ClubCreate } from './screens/onboarding';
import { Home, Team, Tactics_, League, Transfer, Training } from './screens/main';
import { PreMatch, Live, Report, SeasonEnd, Matches } from './screens/match';
import { More, Stadium, Finance, Staff, Facilities, Store, Career, Achievements, Press, Profile, Clan, Social, Ranking, Online, Settings } from './screens/more';

const SCREENS: Record<string, React.ComponentType> = {
  splash: Splash, lang: LangSelect, auth: Auth, club: ClubCreate, home: Home, team: Team, tactics: Tactics_, league: League, transfer: Transfer, training: Training,
  prematch: PreMatch, live: Live, report: Report, seasonEnd: SeasonEnd, matches: Matches, more: More, stadium: Stadium, finance: Finance, staff: Staff, facilities: Facilities,
  store: Store, career: Career, achievements: Achievements, press: Press, profile: Profile, clan: Clan, social: Social, ranking: Ranking, online: Online, settings: Settings,
};
export function App() {
  const screen = useStore((s) => s.screen), toast = useStore((s) => s.toast), save = useStore((s) => s.save);
  const [, force] = React.useReducer((x) => x + 1, 0);
  useEffect(() => { setLang(save?.lang || detectLanguage()); return onLangChange(force); }, []);
  useEffect(() => { document.documentElement.dataset.theme = save?.settings.theme || 'dark'; document.body.classList.toggle('reduce', !!save?.settings.reduceMotion); }, [save?.settings.theme, save?.settings.reduceMotion]);
  const C = SCREENS[screen] || Home;
  return <div className="app"><C />{toast && <div className="toast">{toast}</div>}</div>;
}
