import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api } from "../lib/api";
import type { Profile, Project, Skill } from "../lib/types";

interface DataState {
  profile: Profile | null;
  projects: Project[];
  skills: Skill[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const Ctx = createContext<DataState>({
  profile: null,
  projects: [],
  skills: [],
  loading: true,
  error: null,
  refresh: async () => {},
});

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<DataState, "refresh">>({
    profile: null,
    projects: [],
    skills: [],
    loading: true,
    error: null,
  });

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const [profile, projects, skills] = await Promise.all([
        api.getProfile(),
        api.getProjects(),
        api.getSkills(),
      ]);
      setState({
        profile,
        projects,
        skills,
        loading: false,
        error: null,
      });
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        error: e instanceof Error ? e.message : "Failed to load portfolio data",
      }));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <Ctx.Provider value={{ ...state, refresh }}>{children}</Ctx.Provider>;
}

export const usePortfolio = () => useContext(Ctx);
