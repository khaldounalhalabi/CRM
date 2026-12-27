import { useNavigate, useLocation } from "react-router";
export function useRecordNavigation(basePath: string) {
  const navigate = useNavigate();
  const { search } = useLocation();
  return (id: string) => {
    void navigate(
      { pathname: `${basePath}/${encodeURIComponent(id)}`, search },
      { replace: true },
    );
  };
}
