"use client"

import React from "react";
import { HeroUIProvider } from "@heroui/react";
const HeroWrapper = ({ children }: { children: React.ReactNode }) => {
    return <HeroUIProvider>{children}</HeroUIProvider>;
};

export default HeroWrapper; 