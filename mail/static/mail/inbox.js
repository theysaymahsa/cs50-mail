//done
document.addEventListener('DOMContentLoaded', function() {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);ا


  document.querySelector("#compose-form").addEventListener('submit', send_email);

  // By default, load the inbox
  load_mailbox('inbox');
});

function compose_email() {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}


//done
function load_mailbox(mailbox) {


  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';


  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  fetch(`/emails/${mailbox}`)
    .then(response => response.json())
    .then(emails => {
      emails.forEach(singleEmail => {
        const newEmail = document.createElement('div');
        newEmail.className = `list-group-item ${singleEmail.read ? 'read' : 'unread'}`;
        newEmail.innerHTML = `
          <strong>${mailbox === 'sent' ? 'To: ' + singleEmail.recipients.join(', ') : singleEmail.sender}</strong>

         :   ${singleEmail.subject},&nbsp;<span style="float:right">${singleEmail.timestamp}</span>
        `;


        newEmail.addEventListener('click', () => view_email(singleEmail.id));


        document.querySelector('#emails-view').append(newEmail);

      });
    });
}

//done
function send_email(event){
  event.preventDefault();


  const recipients=document.querySelector('#compose-recipients').value;
  const subject=document.querySelector('#compose-subject').value;
  const body=document.querySelector('#compose-body').value;


  fetch('/emails', {
  method:'POST',
  body: JSON.stringify({
    recipients: recipients,
    subject: subject,
    body: body,
  }),
  headers: {
    'Content-Type': 'application/json'
  }
})
.then (response=>response.json())
.then(result=>{
  console.log(result);
  load_mailbox('sent');
});
}


function view_email(email_id) {
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#emails-view').innerHTML = '';


  fetch(`/emails/${email_id}`)
    .then(response => response.json())
    .then(email => {
      const emailDiv = document.createElement('div');
      emailDiv.innerHTML = `
        <p><strong>From:</strong> ${email.sender}</p>
        <p><strong>To:</strong> ${email.recipients.join(', ')}</p>
        <p><strong>Subject:</strong> ${email.subject}</p>
        <p><strong>Timestamp:</strong> ${email.timestamp}</p>
        <hr>
        <p>${email.body}</p>
      `;
      const replyBtn = document.createElement('button');
      replyBtn.className = 'btn btn-sm btn-outline-secondary ms-2';
      replyBtn.innerText = 'Reply';
      replyBtn.addEventListener('click', () => reply_email(email));
      emailDiv.append(replyBtn);

      if (email.sender !== document.querySelector('#user-email').innerText) {
        const archiveBtn = document.createElement('button');
        archiveBtn.className = 'btn btn-sm btn-outline-primary';
        archiveBtn.innerText = email.archived ? 'Unarchive' : 'Archive';

        archiveBtn.addEventListener('click', () => {
          fetch(`/emails/${email_id}`, {
            method: 'PUT',
            body: JSON.stringify({
              archived: !email.archived
            })
          })
          .then(() => load_mailbox('inbox'));
        });


        emailDiv.append(archiveBtn);
      }
      document.querySelector('#emails-view').append(emailDiv);


      if (!email.read) {
        fetch(`/emails/${email_id}`, {
          method: 'PUT',
          body: JSON.stringify({
          read: true
        })
      });
    }
  });
 }


//done
function reply_email(email) {
  compose_email();
  document.querySelector('#compose-recipients').value = email.sender;
  let subject = email.subject;
  if (!subject.startsWith('Re:')) {
    subject = 'Re: ' + subject;
  }
  document.querySelector('#compose-subject').value = subject;

  document.querySelector('#compose-body').value =
    `\n\nOn ${email.timestamp} ${email.sender} wrote:\n${email.body}`;
}


