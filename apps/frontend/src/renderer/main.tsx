import React from "react";
import { createRoot } from "react-dom/client";
import { Monitor } from "lucide-react";

import { Button } from "@/renderer/components/ui/button";
import "./styles.css";
import App from "./App";

const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:4000";



createRoot(document.getElementById("root")!).render(<App />);
