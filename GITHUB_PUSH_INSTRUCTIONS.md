# Instructions to Push Both Repositories to GitHub

Your code is committed and ready with all 30 essential products, image assets, store front, and admin portal.

Your configured Git credentials:
- **User**: `SumedhKotha1314`
- **Email**: `sumedhkotha9381@gmail.com`

---

## Method 1: Using GitHub Personal Access Token (PAT) (Fastest - paste here in chat)

If you generate a GitHub Token with `repo` scope:
1. Go to: **https://github.com/settings/tokens/new**
2. Note: `Kirana-Deploy`
3. Expiration: 30 days (or no expiration)
4. Check the box for: **`repo`** (Full control of private repositories)
5. Click **Generate token** at the bottom and copy it (`ghp_...`).
6. Paste the token here in our chat, and I will instantly run the automated git commands to create and push:
   - Repository 1: `https://github.com/SumedhKotha1314/sri-balaji-kirana-store`
   - Repository 2: `https://github.com/SumedhKotha1314/sri-balaji-kirana-admin`

---

## Method 2: Create the 2 Repositories on GitHub Web and Push via Terminal

### Step 1: Create the 2 Repositories
1. Open **https://github.com/new**
2. Create Repo 1: **`sri-balaji-kirana-store`** (Leave "Initialize with README" unchecked)
3. Create Repo 2: **`sri-balaji-kirana-admin`** (Leave "Initialize with README" unchecked)

### Step 2: Push Customer Store Repository
In your PowerShell terminal, run:
```powershell
git remote add origin https://github.com/SumedhKotha1314/sri-balaji-kirana-store.git
git branch -M main
git push -u origin main
```

### Step 3: Push Admin Portal Repository
```powershell
git remote add admin-origin https://github.com/SumedhKotha1314/sri-balaji-kirana-admin.git
git push -u admin-origin main
```
