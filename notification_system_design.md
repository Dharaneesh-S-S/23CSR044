Stage 1 : * 1e12
The main objective of the stage 1 is to dispaly the most important 10 notifications sent from placement or result or event commitee.

Approach :

  *The notifications are fetched using api.
  *Weight has been assigned to each notification based on the sender. here placement has the heighest priority where the event has the lowest.
  *Now score is been calculated to display the important notifications in the top. The score is calculated by multiplying the priority and the time stamp so that he messages are seperated based on priority and also within the same type they are arranged according to the time they are send.












Postman testing steps
1. Create a new GET request in Postman.
2. URL: http://4.224.186.213/evaluation-service/notifications
3. Under Headers add: Key: x-api-key  Value: <your key>
4. Send the request. You should receive a JSON response with `notifications` array.
5. Use the same header and body if you re-create requests shown in UI debugging. The script uses the same header.

