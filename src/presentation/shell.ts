'use client';

import {createContext, useContext} from 'react';

/** Memuat ulang data shell (mis. nama situs) setelah halaman mengubahnya. */
export const ReloadShellContext = createContext<() => void>(() => {});
export const useReloadShell = () => useContext(ReloadShellContext);
