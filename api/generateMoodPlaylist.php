kratos
kratosbozo
Invisible

kratos
 — 
11/15/24, 1:51 PM
Image
liana
 — 
11/15/24, 1:55 PM
oh
heh
kratos
 — 
11/15/24, 4:16 PM
there's no frame for forgot password in the new figma right?
ion see one
MisterY
 — 
11/15/24, 4:18 PM
nah i think the design is gonna be the same as login and sign up
kratos
 — 
11/15/24, 4:18 PM
im just gonna change it to match the general theme then
Seohyeon Kim
 — 
11/15/24, 4:19 PM
Oh forgot password task assign to you? 
I’m little confused what i’m assigned. I gonna ask her
MisterY
 — 
11/15/24, 4:21 PM
ye the boxes are fine as it is now. it's the background and overall theme
kratos
 — 
11/15/24, 4:21 PM
yeah im just following the task assigned to me on the last pm report
look okay? 
Image
Seohyeon Kim
 — 
11/15/24, 4:22 PM
Ohh got it thanks
MisterY
 — 
11/15/24, 4:23 PM
looks great. i think the rectangle boxes can be little rounded and the top padding can be shortened ?
idk looks fine
kratos
 — 
11/15/24, 4:24 PM
Image
MisterY
 — 
11/15/24, 4:25 PM
yeah looks better now. also, change the name to TBD before you merge.
kratos
 — 
11/15/24, 4:26 PM
heh
change what name
oh
lmfao
nv,
MisterY
 — 
11/15/24, 4:26 PM
haha
yea
she designed the whole figma with TDB
kratos
 — 
11/15/24, 4:26 PM
i knew that already, was testing your observation skills
MisterY
 — 
11/15/24, 4:27 PM
did i pass bro?
kratos
 — 
11/15/24, 4:27 PM
you did aight
kratos
 — 
11/15/24, 7:53 PM
just a disclaimer, save playlists is down again
everything else seems to be working tho
Nas
 — 
11/15/24, 8:00 PM
If it's 505 check the database names defined in the file. I just had that earlier today
kratos
 — 
11/15/24, 8:00 PM
its not a 505
Nas
 — 
11/15/24, 8:01 PM
Ahhh good luck
kratos
 — 
11/15/24, 8:19 PM
https://se-dev.cse.buffalo.edu/CSE442/2024-Fall/nafismor/
@everyone sorry to ping you all, but aside from my ui changes i also had to change homepage, settings and profile page to fix a few stuff. Can yall quickly run through the app on my server to see if all your features are working fine before i merge to dev. Thank you.
kratos
 — 
11/15/24, 8:30 PM
Actually nvm this contains stuff from dev, bunch of new features aren’t on dev yet
Nas
 — 
11/19/24, 9:57 AM
Hey guys, minor question, but my task was to link the unique url share profile button to the navigation bar. Rn, I have it so when you click "Share Account", this overlay pops up. Should I style this overlay differently to match the rest of the website? Or should I get rid of the overlay and just make a whole separate webpage? there's no indication on the figma of what she wants, so idk what do yall think?
Image
kratos
 — 
11/19/24, 10:37 AM
Yeah you could change it
liana
 — 
11/19/24, 11:53 AM
wait
wtf my fileZilla is just gone off my compter
💀
liana
 — 
11/19/24, 4:44 PM
@MisterY @Seohyeon Kim are yall free? were in lockwood rn if yall wanna pu
MisterY
 — 
11/19/24, 4:47 PM
yo im in lockwood too. coming.
liana
 — 
11/19/24, 4:47 PM
okays
Seohyeon Kim
 — 
11/19/24, 5:16 PM
Sorry🥹 i’m in my home now
liana
 — 
11/19/24, 5:16 PM
its okk
Nas
 — 
11/19/24, 5:37 PM
for 220. Idk if this is the right screenshot or not, but ....
Image
liana pinned a message to this channel. See all pinned messages.
 — 
11/19/24, 5:38 PM
liana
 — 
11/19/24, 6:51 PM
Image
swipeBG.png
Nas
 — 
11/19/24, 8:14 PM
OK! So FYI, I expanded Seohyeon's task and got all the spotify api requests to work with the token in the database. Basically, I modified the callback.php file more to store a the reset_token and token_expiry data. Then I added a file "token_utils.php" which defines a function to return the most recent token (either the old access token or a new token which we get from the reset token). I also modified all the php files which call the spotify endpoint. This makes it so each TBD user can link their own spotify to their own tbd account without needed to log in each time. Different TBD accounts can be linked to different spotify accounts. NOTE: all these are linked to my localhost rn.

<?php
session_start();

include ('db_connection.php');

$client_id = '6af8d08dc8214a1a9970327659dcb156';

Expand
callback.php3 KB

<?php
include('db_connection.php');

function getValidAccessToken($user_id, $client_id, $client_secret) {
    global $conn; // Use the database connection from db_connection.php

Expand
token_utils.php3 KB

<?php
session_start();
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

Expand
getRecentlyPlayedTracks.php2 KB

<?php
session_start();

header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

Expand
generateMoodPlaylist.php2 KB

<?php
session_start();

header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

Expand
getGenre.php3 KB

<?php
session_start();
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

Expand
generateRecommendedPlaylist.php6 KB

<?php
session_start();

// Enable error reporting for debugging (should be turned off in production)
error_reporting(E_ALL);
ini_set('display_errors', 1);

Expand
savePlaylistToTBD.php10 KB
Rn. all these are working for me locally, but its a little hard to test the reset_token since we need to actually give it time to expire. ill check tomorrow of its still working
ooo also for reference, this is how I set up the database for the tokens. Its mostly the same as Seohyeon's but I changed the token_expiry to DATETIME instead of VARCHAR 
Image
liana
 — 
11/19/24, 8:42 PM
@Nas ive pushed my stuff to dev
Nas
 — 
11/19/24, 9:00 PM
Awesome! I try to get my stuff up there sometime tn
Seohyeon Kim
 — 
Yesterday at 3:03 AM
Thank you so much
Nas
 — 
Yesterday at 9:19 AM
Just to confirm, we're allowed to do that thing where we merge multiple times to dev just as long as we right a comment as to why?
liana
 — 
Yesterday at 9:19 AM
ya
Nas
 — 
Yesterday at 9:20 AM
Sweet. thanks
Nas
 — 
Yesterday at 10:15 AM
Forget what I said before, I fixed both of these files to work with the token in the database, and also unique urls. I push both these 2 files to dev and also updated the profile page js file a little to fix these 2 files (they were kinda broken a lil, they werent handling when there wasnt a token in the database but now they do) 

<?php
session_start();

header("Access-Control-Allow-Origin: http://localhost:3000");
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

Expand
getSpotifyName.php3 KB

<?php
session_start();

header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

Expand
getUserPlaylists.php6 KB
liana
 — 
Yesterday at 10:31 AM
danm girll tyy
Nas
 — 
Yesterday at 11:45 AM
Damn I always knew Wyoming wasnt a real place /j
Image
(im messing around with other peoples prods again)
liana
 — 
Yesterday at 11:45 AM
LOLLL
love how they put it there as an option anyways
MisterY
 — 
Yesterday at 12:00 PM
@liana , im moving your tasks to testing now as sabrina just said
also, should all of our user stories need to be in testing too now ? 
liana
 — 
Yesterday at 12:03 PM
okay tyy
Nas
 — 
Yesterday at 12:03 PM
Not the friends Story or UI cause we're not done with those I think
MisterY
 — 
Yesterday at 12:03 PM
ok
liana
 — 
Yesterday at 12:27 PM
oh wow thank god she posted early this time
Nas
 — 
Yesterday at 12:28 PM
Ok, not to complain but why is my task just changing font styles on one overlay and thats it. Like yall have so much more to do than me. im basically done
liana
 — 
Yesterday at 12:29 PM
you did all that work last night too tho
even tho it’s not official I think you deserve it
Nas
 — 
Yesterday at 12:29 PM
shes doesnt know that
maybe I should ask her to assign me the stuff I did last night. At least we can get it in the github that way
???
liana
 — 
Yesterday at 12:30 PM
mmmm
if you want yeah
kratos
 — 
Yesterday at 2:21 PM
I was tasked with adding following functionality on settings page
Doesn’t the settings page already have that
At least for add friend by uri
Or is follow and add two different things here
Nas
 — 
Yesterday at 2:22 PM
I just implemented searching for friends. There is no friend request actually being sent.
Or rather following being stored in the database
kratos
 — 
Yesterday at 2:29 PM
Gotcha
Thanks
Hm I’m gonna need to add an additional column
Seohyeon Kim
 — 
Yesterday at 6:24 PM
Hey guys. I'm trying to revamp our setting page. Do you think we need "Not Connected" section and "Sign Out" section? and "x button"? TBH, I don't want to remove "Not Connected" section for checking the status easily. But I think "Sign Out" can be removed on setting page. Because in the hamburger menu, there is logout. Also in the hamburger menu, there is home to redirect to homepage. So I think we can remove x button too 
Image
Other css will be adjusted soon don't worry about that!!
Nas
 — 
Yesterday at 6:33 PM
Youre right, we probably dont need the X or Sign Out. Everything else, idk?
Seohyeon Kim
 — 
Yesterday at 6:33 PM
Thank you!!
liana
 — 
Yesterday at 6:46 PM
oh when you guys used squanda one, did yall have to import the font?
i put in squanda one and it turned into this font
Image
Nas
 — 
Yesterday at 6:51 PM
For the homepage? No
Image
If youre using css then idk?
liana
 — 
Yesterday at 8:44 PM
💀
my god
its cause ive been spelling it as squanda
and not squada
;-;
kratos
 — 
Yesterday at 10:27 PM
What’s a squada
liana
 — 
Yesterday at 10:28 PM
the font heh
squada one
Nas
 — 
Today at 12:54 PM
Silly question, but she still didnt update my task like she said she was going it, if I made a task card / Github branch anyway do you think id be fine to do that? 
liana
 — 
Today at 1:47 PM
I think it’s fine since she texted saying that she’ll add it
liana
 — 
Today at 4:46 PM
omg my background is black now
this is magic
i swear i did not touch it
and it was green yesterday
MisterY
 — 
Today at 4:47 PM
Owow told you it kinda happened similar to me too
I think it happened when you changed earlier. But session was having that background for some reason prolly
liana
 — 
Today at 4:49 PM
wowowow
thats cool
it looks sm better now
kratos
 — 
Today at 4:59 PM
Imma start on my task now which is adding be functionality for follow
Now my confusion lies in whether or not we’re considering add and follow to be the same ?
Like on the settings page there’s an add option, how would that be different than follow
liana
 — 
Today at 5:34 PM
I think it’ll be the same
kratos
 — 
Today at 5:40 PM
aight im just gonna change add to follow
kratos
 — 
Today at 6:18 PM
why was the settings component name changed to GOODSettings?
if its not important then im changing it back to Settings
Nas
 — 
Today at 6:20 PM
oh im sorry thats my b.
my setting thing was crashing a couple nights ago so i had to do a lot of wack stuff to get it working again
kratos
 — 
Today at 6:42 PM
Nothing is working for me
signing in to Spotify it redirects me to home page but then immediately sends me back to the Spotify sync page
Was it working locally before pushing to dev
Nas
 — 
Today at 6:45 PM
Im not quite sure what exactly is on dev, but if I had to guess Id say maybe its an isssue with the tokens. If callback.php is still storing the token in the session variables, then that may be your issue. The file which sends you back to spotify page is checking to see if the logged in user has a token stored in the database. its redirecting you cause its not finding one.
kratos
 — 
Today at 6:54 PM
Yeah that’s probably it
But didn’t you rewrite the php files to now use the db for access token?
Imma just copy that
Nas
 — 
Today at 6:55 PM
yeah, if you just copy callback.php and update your database it should fix the issue.
kratos
 — 
Today at 6:56 PM
Do you want me to push all those changes to dev?
kratos
 — 
Today at 6:56 PM
These files
Nas
 — 
Today at 6:56 PM
the token in the database changes?
No
Im doing that as my task
kratos
 — 
Today at 6:56 PM
Can you push so we can have access to them
Nas
 — 
Today at 6:57 PM
Yeah, Ill start on it no w
now
Nas
 — 
Today at 7:44 PM
I pushed all the files to dev. Sorry it took so long
kratos
 — 
Today at 8:11 PM
no no its all good,thank you for changing all the php files
i was only asking you to push them because if i merged to dev with my branch it would update all the php files with your code and i dont wanna take credit for your work
﻿

<?php
session_start();

header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

include('db_connection.php');
include('token_utils.php'); // Include the centralized token utility

// Ensure the user is authenticated
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

$user_id = $_SESSION['user_id'];
$client_id = '6af8d08dc8214a1a9970327659dcb156';
$client_secret = 'ef0df14ce9b946ab95b10d89136bcce9';

$mood = $_GET['mood']; // Get mood from query parameters

try {
    // Get a valid access token
    $access_token = getValidAccessToken($user_id, $client_id, $client_secret);

    // Fetch recommendations from Spotify API
    $endpoint = "https://api.spotify.com/v1/recommendations?seed_genres={$mood}&limit=20";
    $ch = curl_init($endpoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "Authorization: Bearer $access_token"
    ]);

    $response = curl_exec($ch);
    curl_close($ch);

    if ($response === false) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to fetch mood playlist']);
        exit();
    }

    // Debug: Log the response to ensure tracks have URIs
    error_log('Spotify Recommendations Response: ' . $response);

    // Return the response to the frontend
    echo $response;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
    exit();
}
?>

generateMoodPlaylist.php2 KB
