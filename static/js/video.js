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

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString(); // یا هر فرمت دلخواه دیگر
}

function getComments(videoId) {
    return fetch(`/get_comments/${videoId}`)
        .then(response => response.json())
        .catch((error) => {
            console.error('Error:', error);
        });
}


document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('id');

    if (movieId) {
        const videoData = {
            3: {
                title: "Adaptive Streaming Test Pattern",
                year: "Coursework demo",
                genre: "Test pattern",
                duration: "6 seconds",
                type: "Local MPEG-DASH",
                src: "/static/demo/manifest.mpd"
            }
        };
        const movie = videoData[movieId];
        document.title = movie.title
        document.getElementById('videoTitle').textContent = movie.title;
        document.getElementById('videoYear').textContent = `Year: ${movie.year}`;
        document.getElementById('videoGenre').textContent = `Genre: ${movie.genre}`;
        document.getElementById('videoDuration').textContent = `Duration: ${movie.duration}`;
        document.getElementById('videoType').textContent = `Type: ${movie.type}`;
        // document.getElementById('videoSummary').textContent = movie.summary;
        const videoPlayer = document.getElementById("videoPlayer");
        const qualitySelector = document.getElementById("qualitySelector");
        let player;

        if (parseInt(movieId) === 1 || parseInt(movieId) === 2) {
            videoPlayer.src = movie.src;
            videoPlayer.load();
            qualitySelector.style.display = 'none';
        } else if (parseInt(movieId) === 3 || parseInt(movieId) === 4 || parseInt(movieId) === 5) {
            player = dashjs.MediaPlayer().create();
            player.initialize(videoPlayer, movie.src, true);
            qualitySelector.style.display = 'inline-block';

            player.on(dashjs.MediaPlayer.events.STREAM_INITIALIZED, function () {
                const bitrates = player.getBitrateInfoListFor('video');
                console.log('Available bitrates:', bitrates);

                // Clear existing options
                while (qualitySelector.firstChild) {
                    qualitySelector.removeChild(qualitySelector.firstChild);
                }

                // Add auto option
                const autoOption = document.createElement('option');
                autoOption.value = 'auto';
                autoOption.textContent = 'Auto';
                qualitySelector.appendChild(autoOption);

                // Add quality options
                bitrates.forEach(function (bitrate, index) {
                    const option = document.createElement('option');
                    option.value = bitrate.height;
                    option.textContent = `${bitrate.height}p`;
                    qualitySelector.appendChild(option);
                });
            });

            qualitySelector.addEventListener('change', function () {
                const quality = this.value;
                console.log('Selected quality:', quality);

                if (quality === 'auto') {
                    console.log('Switching to auto quality');
                    player.updateSettings({'streaming': {'abr': {'autoSwitchBitrate': {'video': true}}}});
                } else {
                    console.log('Switching to manual quality');
                    player.updateSettings({'streaming': {'abr': {'autoSwitchBitrate': {'video': false}}}});

                    const availableQualities = player.getBitrateInfoListFor('video');
                    console.log('Available qualities:', availableQualities);

                    const selectedQualityIndex = availableQualities.findIndex(q => q.height === parseInt(quality));
                    console.log('Selected quality index:', selectedQualityIndex);

                    if (selectedQualityIndex !== -1) {
                        player.setQualityFor('video', selectedQualityIndex);
                        console.log('Quality set to:', quality);
                    } else {
                        console.error('Selected quality not found');
                    }
                }
            });
        } else if (parseInt(movieId) === 6) {
            // کد مربوط به HLS
            if (Hls.isSupported()) {
                player = new Hls();
                player.loadSource(movie.src);
                player.attachMedia(videoPlayer);
                qualitySelector.style.display = 'inline-block';

                player.on(Hls.Events.MANIFEST_PARSED, function (event, data) {
                    // Clear existing options
                    while (qualitySelector.firstChild) {
                        qualitySelector.removeChild(qualitySelector.firstChild);
                    }

                    // Add auto option
                    const autoOption = document.createElement('option');
                    autoOption.value = '-1';
                    autoOption.textContent = 'Auto';
                    qualitySelector.appendChild(autoOption);

                    // Add quality options
                    const qualities = data.levels.map(level => level.height);
                    qualities.forEach((quality, index) => {
                        const option = document.createElement('option');
                        option.value = index;
                        option.textContent = `${quality}p`;
                        qualitySelector.appendChild(option);
                    });
                });

                qualitySelector.addEventListener('change', function () {
                    const quality = parseInt(this.value);
                    if (quality === -1) {
                        player.currentLevel = -1; // Auto
                    } else {
                        player.currentLevel = quality;
                    }
                });
            } else if (videoPlayer.canPlayType('application/vnd.apple.mpegurl')) {
                // For Safari
                videoPlayer.src = movie.src;
                videoPlayer.addEventListener('loadedmetadata', function () {
                    videoPlayer.play();
                });
            }

        }
        // تنظیم data-movie برای دکمه‌ها
        document.querySelector('.show-more').setAttribute('data-movie', movieId);
        document.querySelector('.add-comment').setAttribute('data-movie', movieId);

        // کد مربوط به نمایش و افزودن کامنت‌ها (مشابه script.js)
        let commentsData = {
            1: [],
            2: [],
            3: [],
            4: [],
            5: [],
            6: []
        };

        const showMoreButton = document.querySelector('.show-more');
        const addCommentButton = document.querySelector('.add-comment');
        const commentList = document.getElementById('comment-list-video');

        showMoreButton.addEventListener('click', (event) => {
            event.stopPropagation();
            getComments(movieId).then(comments => {
                if (comments) {
                    commentsData[movieId] = comments;
                    const commentList = document.getElementById(`comment-list-video`);
                    const currentComments = commentList.children.length;
                    const newComments = commentsData[movieId].slice(0, currentComments + 5);
                    let flag = commentList.firstChild.textContent === commentsData[movieId][0].content;
                    while (commentList.firstChild) {
                        commentList.removeChild(commentList.firstChild);
                    }
                    newComments.forEach(comment => {
                        commentList.appendChild(createCommentElement(comment));
                        if (flag) {
                            commentList.scrollTo({top: 0, behavior: 'smooth'})
                        } else {
                            commentList.scrollTo({top: commentList.scrollHeight, behavior: 'smooth'})
                        }
                    });
                    window.scrollTo(0, document.body.scrollHeight);
                    if (commentList.children.length >= commentsData[movieId].length) {
                        showMoreButton.disabled = true;
                    }
                }
            })
        });

        addCommentButton.addEventListener('click', (event) => {
            event.stopPropagation();
            openCommentModal(movieId);
        });

        function openCommentModal(movieId) {
            const modal = document.getElementById("comment-modal");
            const submitButton = document.getElementById("submit-comment");

            modal.style.display = "block";

            submitButton.onclick = function () {
                const commentInput = document.getElementById("new-comment").value;
                if (commentInput.trim() !== "") {
                    // const newComment = document.createElement("li");
                    // newComment.textContent = commentInput;
                    addComment(movieId, commentInput).then((response) => {
                        commentsData[movieId].unshift(createCommentElement(response));
                        commentList.insertBefore(createCommentElement(response), commentList.firstChild);
                        document.getElementById('new-comment').value = '';
                        modal.style.display = 'none';
                        window.scrollTo({top: document.getElementById('videoSummary').offsetTop, behavior: 'smooth'})
                    }).catch((error) => {
                        alert(error);
                        console.error(error);
                    })
                }
            };
        }

        // Close modal when clicking outside of it
        window.onclick = function (event) {
            const modal = document.getElementById("comment-modal");
            if (event.target == modal) {
                modal.style.display = "none";
            }
        }

        // Close modal when clicking on the close button
        const closeButton = document.querySelector(".close-button");
        closeButton.onclick = function () {
            const modal = document.getElementById("comment-modal");
            modal.style.display = "none";
        }

        // Initial display of comments
        getComments(movieId).then(comments => {
            if (comments) {
                commentsData[movieId] = comments;
                const initialComments = commentsData[movieId].slice(0, 5);
                initialComments.forEach(comment => {
                    // const li = document.createElement('li');
                    // li.textContent = comment.content;
                    commentList.appendChild(createCommentElement(comment));
                });
                if (commentList.children.length >= commentsData[movieId].length) {
                    showMoreButton.disabled = true;
                }
            }
        });

        function updateShowMoreButton() {
            fetch(`/get_comments_number/${movieId}`)
                .then(response => response.json()).then((response) => {
                    if (response.number > commentList.children.length) {
                        showMoreButton.disabled = false;
                    }else {
                        showMoreButton.disabled = true;
                    }
                }
            )
                .catch((error) => {
                    console.error('Error:', error);
                });
        }
    }
    const intervalId = setInterval(updateShowMoreButton, 5000);
})
;