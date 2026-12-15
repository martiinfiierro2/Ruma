import TopBar from "../components/TopBar";
import EmptyState from "../components/EmptyState";
import { routes } from "../config/navigation";
import { texts } from "../config/texts";

export default function NotFound() {
  return (
    <>
      <TopBar title="" back={routes.biblioteca} />
      <EmptyState title={texts.app.notFound} text={texts.app.notFoundText} />
    </>
  );
}
