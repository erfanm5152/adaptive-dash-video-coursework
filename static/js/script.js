function createCommentElement(comment) {
    const li = document.createElement('li');
    const content = document.createElement('p');
    content.textContent = comment.content;

    const div = document.createElement('div');
    div.className = 'comment-element'

    const sentiment = document.createElement('span');
    sentiment.textContent = getSentimentEmoji(comment.sentiment);
    sentiment.className = 'sentiment';

    const time = document.createElement('span');
    time.textContent = formatDate(comment.timestamp);
    time.className = 'timestamp';

    li.appendChild(content);
    div.appendChild(sentiment);
    div.appendChild(time);
    li.appendChild(div);
    return li;
}

function getSentimentEmoji(sentiment) {
    switch (sentiment) {
        case 'Positive':
            return '😊';
        case 'Negative':
            return '😞';
        case 'Neutral':
            return '😐';
        default:
            return '';
    }
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString(); // یا هر فرمت دلخواه دیگر
}

function addComment(videoId, content) {
    return fetch('/add_comment', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({video_id: videoId, content: content})
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            console.log('Success:', data);
            return data; // برگرداندن داده‌ها برای استفاده در جای دیگر
        })
        .catch((error) => {
            console.error('Error:', error);
            throw error; // پرتاب خطا برای مدیریت در جای دیگر
        });
}

function getComments(videoId) {
    return fetch(`/get_comments/${videoId}`)
        .then(response => response.json())
        .catch((error) => {
            console.error('Error:', error);
        });
}

let commentsData = {
        1: [],
        2: [],
        3: [],
        4: [],
        5: [],
        6: []
    };

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.show-more').forEach((button) => {
        if (button.disabled) {
            let movieId = button.getAttribute('data-movie')
            fetch(`/get_comments_number/${movieId}`)
                .then(response => response.json()).then((response) => {
                    if (response.number > commentsData[movieId].length) {
                        button.disabled = false;
                    }
                }
            )
                .catch((error) => {
                    console.error('Error:', error);
                });
        }
    });

    document.querySelectorAll('.show-more').forEach(button => {
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            const movieId = button.getAttribute('data-movie');
            getComments(movieId).then(comments => {
                if (comments) {
                    commentsData[movieId] = comments;
                    const commentList = document.getElementById(`comment-list${movieId}`);
                    const currentComments = commentList.children.length;
                    let flag = commentList.firstChild.textContent === commentsData[movieId][0].content;
                    while (commentList.firstChild) {
                        commentList.removeChild(commentList.firstChild);
                    }
                    const newComments = commentsData[movieId].slice(0, currentComments + 5);
                    newComments.forEach(comment => {
                        commentList.appendChild(createCommentElement(comment));
                        if (commentList.children.length > 5) {
                            if (flag) {
                                commentList.scrollTo({top: 0, behavior: 'smooth'});
                            } else {
                                commentList.scrollTo({top: commentList.scrollHeight, behavior: 'smooth'})
                            }
                        }
                    });
                    if (commentList.children.length >= commentsData[movieId].length) {
                        button.disabled = true;
                    }
                }
            });
        });
    });

    document.querySelectorAll('.add-comment').forEach(button => {
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            const movieId = button.getAttribute('data-movie');
            openCommentModal(movieId);
        });
    });

    function openCommentModal(movieId) {
        const modal = document.getElementById("commentModal");
        const submitButton = document.getElementById("submit-comment");

        modal.style.display = "block";

        submitButton.onclick = function () {
            const commentInput = document.getElementById("commentInput").value;
            if (commentInput.trim() !== "") {
                const commentList = document.getElementById(`comment-list${movieId}`);
                const newComment = document.createElement("li");
                newComment.textContent = commentInput;
                commentList.appendChild(newComment);
                document.getElementById("commentInput").value = "";  // Clear the input
                modal.style.display = "none";  // Close the modal
            }
        };
    }

    // Close modal when clicking outside of it
    window.onclick = function (event) {
        const modal = document.getElementById("commentModal");
        if (event.target == modal) {
            modal.style.display = "none";
        }
    }

    // Close modal when clicking on the close button
    const closeButton = document.querySelector(".close-button");
    closeButton.onclick = function () {
        const modal = document.getElementById("commentModal");
        modal.style.display = "none";
    }
    const intervalId = setInterval(() => {
        document.querySelectorAll('.show-more').forEach((button) => {
            if (button.disabled) {
                let movieId = button.getAttribute('data-movie')
                fetch(`/get_comments_number/${movieId}`)
                    .then(response => response.json()).then((response) => {
                        console.log(response.number , commentsData[movieId].length);
                        if (response.number > commentsData[movieId].length) {
                            button.disabled = false;
                        } else {
                            button.disabled = true;
                        }
                    }
                )
                    .catch((error) => {
                        console.error('Error:', error);
                    });
            }
        })
    }, 5000);
});
document.addEventListener('DOMContentLoaded', () => {
    const addCommentButtons = document.querySelectorAll('.add-comment');
    const modal = document.getElementById('comment-modal');
    const closeButton = document.querySelector('.close-button');
    const submitCommentButton = document.getElementById('submit-comment');
    let activeMovieId = null;

    addCommentButtons.forEach(button => {
        button.addEventListener('click', () => {
            activeMovieId = button.getAttribute('data-movie');
            modal.style.display = 'flex';
        });
    });

    closeButton.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    });

    submitCommentButton.addEventListener('click', () => {
        const commentText = document.getElementById('new-comment').value;
        if (commentText.trim() !== '') {
            const commentList = document.getElementById(`comment-list${activeMovieId}`);
            // const newComment = document.createElement('li');
            // newComment.textContent = commentText;
            addComment(activeMovieId, commentText).then((response) => {
                commentsData[activeMovieId].unshift(createCommentElement(response));
                commentList.insertBefore(createCommentElement(response), commentList.firstChild);
                document.getElementById('new-comment').value = '';
                modal.style.display = 'none';
                commentList.scrollTo({top: 0, behavior: 'smooth'})
            }).catch((error) => {
                alert(error);
                console.error(error);
            })

        }
    });
    document.querySelectorAll('.comments').forEach(div => {
        div.addEventListener('click', (event) => {
            event.stopPropagation();
        })
    })
});

