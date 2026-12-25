import { useEffect, useState } from "react";
import { useStore } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { createQueryClient } from "../services/queryClient";

export default function SessionQueries({ children }) {
  const store = useStore();
  const [client] = useState(() => createQueryClient(store));
  useEffect(() => () => client.clear(), [client]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
