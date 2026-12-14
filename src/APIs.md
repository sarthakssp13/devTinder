
authentication router
POST /signup
POST /login
POST /logout

profile router
GET /profile/view
PATCH /profile/edit
PATCH /profile/changepassword

connectionRequestRouter
POST request/send/interested/:userid
POST request/send/ignored/:userid
POST request/review/accepted/:requestId
POST request/review/rejected/:requestId

userRouter
GET /user/connections 
GET /user/requests
GET /user/feed