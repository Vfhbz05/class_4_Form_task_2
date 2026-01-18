import { useOptimistic, useActionState } from 'react';
import styles from './App.module.css';

const initialComments = [
	{id:0, text: 'Ого! Мой комментарий первый!', autor: 'Пётр', date: '2025-01-15 10:30'},
	{id:1, text: 'Хорошая информация, буду использовать в жизни', autor: 'Елизавета', date: '2025-01-15 11:45'},
	{id:2, text: 'Я против такого, отписка', autor: 'Данил', date: '2025-01-18 12:20'},
];

async function addCommentAction(prevState, formData) {
	const comment = formData.get('comment');
	
	if(!comment || comment.trim().length === 0) {
		return { 
			comments: prevState.comments,
			error: 'Заполните текст комментария, он не может быть пустым',
			success: false,
		};
	}

	try {
		await new Promise ((resolve, reject) => {
			setTimeout(() => {
				if (Math.random() > 0.7){
					reject(new Error ('Ошибка сервера'));
				} else {
					resolve();
				}
			}, 2000);
		});

		const newComment = {
			id: Date.now(),
			text: comment.trim(),
			autor: 'Анонимный пользователь',
			date: new Date().toLocaleString(),
			isOptimistic: false,
		};

		return {
			comments: [...prevState.comments, newComment],
			error: null,
			success: true,
		};
	} catch (error) {
		return {
			comments: prevState.comments,
			error: error.message,
			success: false,
		};
	}
}

function CommentsSection () {
	const [state, formAction, isPending] = useActionState(addCommentAction, {
		comments: initialComments,
		error: null,
		success: false,
	});

	const [optimisticComments, addOptimisticComment] = useOptimistic(
		state.comments,
		(currentComments, newComment) => {
			return [
				...currentComments, 
				{
					...newComment,
					id: `temporarily-${Date.now()}`,
					isOptimistic: true
				}
			];
		}
	);

	const onSubmit = (formData) => {
		const comment = formData.get('comment');
		
		if(!comment || !comment.trim()){
			return;
		}

		const optimisticComment = {
			text: comment.trim(),
			autor: 'Анонимный пользователь',
			date: new Date().toLocaleString(),
			isOptimistic: true,
		};

		addOptimisticComment(optimisticComment);
	};

	return(
	<div className = {styles.container}>
		<h1 className = {styles.title}>Комментарии ({optimisticComments.length})</h1>
		
		{state.error && (<div className = {styles.errorText}>{state.error}</div>)}

		{state.success && !isPending && (<div className = {styles.successText}>Комментарий успешно добавлен</div>)}

		<div className = {styles.commentsList}>
			{optimisticComments.map((com) => {
				return (
					<div key = {com.id} className = {`${styles.comment} ${com.isOptimistic ? styles.optimistic : ''}`}>
						<div className = {styles.commentHeader}>
							<span className = {styles.autor}>{com.autor}</span>
							<span className = {styles.date}>{com.date}</span>
						</div>
						<div className = {styles.commentContainer}>
							<p className = {styles.commentText}>{com.text}</p>	
						</div>
					</div>
				);
			})}
		</div>
		
		<form action={formAction} onSubmit={(e) => onSubmit(new FormData(e.currentTarget))} className = {styles.form}>
			<div className = {styles.formContainer}>
				<span className = {styles.span}>Добавить комментарий</span>
				<textarea
					id = 'comment'
					name = 'comment'
					placeholder = 'Напишите ваш комментарий'
					className = {styles.textarea}
					disabled = {isPending}
					rows = {4}
				/>
				<div className = {styles.formBack}>
					<button 
						type= 'submit' 
						className = {`${styles.submitButton} ${isPending ? styles.submitting : ''}`}
						disabled={isPending}
					>
						{isPending ? (
							<span>Отправка...</span>
						) : (
							'Отправить комментарий'
						)}
					</button>
				</div>
			</div>
		</form>
	</div>
	);
}

export default CommentsSection;
