/** Simula latência de rede em desenvolvimento com mock. */
export function mockDelay(ms = 150): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
