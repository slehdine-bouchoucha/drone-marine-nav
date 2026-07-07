interface RevocationEntry {
  expiresAt: number;
}
class TokenRevocationStore {
private readonly store = new Map<string, RevocationEntry>();
async revoke(jtti:string,tokenExpUnix:number): Promise<void> {
  this.store.set(jtti, { expiresAt: tokenExpUnix });
}

 async isRevoked(jti: string): Promise<boolean> {
    const entry = this.store.get(jti);
    if (!entry) return false;
 
    if (entry.expiresAt < Math.floor(Date.now() / 1000)) {
      this.store.delete(jti);
      return false;
    }
 
    return true;
   
  }

}
export const tokenRevocationStore = new TokenRevocationStore();