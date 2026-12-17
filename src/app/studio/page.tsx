import { isStudioAuthenticated, getPortfolioState } from "@/lib/portfolio-actions";
import StudioWorkbench from "@/components/studio/StudioWorkbench";

export default async function StudioPage() {
  const authed = await isStudioAuthenticated();
  const initialState = authed ? await getPortfolioState() : null;
  return <StudioWorkbench initiallyAuthenticated={authed} initialState={initialState} />;
}
